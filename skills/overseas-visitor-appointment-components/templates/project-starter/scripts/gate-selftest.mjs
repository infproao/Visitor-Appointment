#!/usr/bin/env node
/**
 * 门禁反向 / 正向自检（gate-selftest）
 *
 * 在临时目录生成 fixture，以子进程运行 check-components.mjs（--json），
 * 断言 G9 自绘取景框、G10 弹层底栏的判定结果与预期一致。
 * 用法：npm run gate:selftest
 * 退出码：0 = 全部用例通过；1 = 有用例未通过。
 *
 * 覆盖用例（对应本轮整改口径）：
 *  G9 不误报：普通角标 / badge / 圆角 → 不 FAIL
 *  G9 真阳性：scan-corner / scan-line / frame__corner--tl / corner--tl 带边框 → FAIL
 *  G10 反向：底栏只绑数据变量 / 底栏无条件 → FAIL
 *  G10 正向：底栏条件关联弹层状态 → PASS
 *  G10 存疑：裸弹层、状态未识别 → WARN（不得静默 PASS）
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const CHECKER = path.join(HERE, 'check-components.mjs')

/** 一条自检用例：name 名称；vue 页面正文；expect 期望 G9/G10 等级 */
const cases = [
  {
    name: 'G9 假阳性：普通角标 / badge / 圆角 不 FAIL',
    vue: `<template><div class="card"><span class="card-corner-tag">标签</span><span class="corner-badge">徽标</span></div></template>
<style scoped>
.card-corner-tag { border-radius: 12px; padding: 4px 8px; background: #f2f3f5; }
.corner-badge { border-radius: 8px; padding: 2px 6px; }
</style>`,
    expect: { g9: 'NOT_FAIL' }
  },
  {
    name: 'G9 真阳性：.scan-corner 带 border → FAIL',
    vue: `<template><div class="scanner"><i class="scan-corner"></i></div></template>
<style scoped>
.scan-corner { border-top: 2px solid #fff; border-left: 2px solid #fff; }
</style>`,
    expect: { g9: 'FAIL' }
  },
  {
    name: 'G9 真阳性：.scan-line 扫描线 → FAIL',
    vue: `<template><div class="scanner"><i class="scan-line"></i></div></template>
<style scoped>
.scan-line { height: 1px; background: #22BBB3; }
</style>`,
    expect: { g9: 'FAIL' }
  },
  {
    name: 'G9 真阳性：.frame__corner--tl（BEM）带 border → FAIL',
    vue: `<template><div class="scanner"><i class="frame__corner--tl"></i></div></template>
<style scoped>
.frame__corner--tl { border-top: 2px solid #fff; border-left: 2px solid #fff; }
</style>`,
    expect: { g9: 'FAIL' }
  },
  {
    name: 'G9 真阳性：.corner--tl（双横线修饰符）带 border → FAIL',
    vue: `<template><div class="scanner"><i class="corner--tl"></i></div></template>
<style scoped>
.corner--tl { border-top: 2px solid #fff; border-left: 2px solid #fff; }
</style>`,
    expect: { g9: 'FAIL' }
  },
  {
    name: 'G10 反向：底栏只绑数据变量 appt、弹层绑 showIssue → FAIL',
    vue: `<template>
  <div class="page">
    <CredentialIssuePage v-model:show="showIssue" />
    <div v-if="appt" class="bar"><button>发放凭证</button></div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const showIssue = ref(false)
const appt = ref(false)
</script>
<style scoped>
.bar { position: fixed; bottom: 0; left: 0; right: 0; }
</style>`,
    expect: { g10: 'FAIL' }
  },
  {
    name: 'G10 反向：底栏无 v-if / v-show 条件 → FAIL',
    vue: `<template>
  <div class="page">
    <CredentialIssuePage v-if="showIssue" />
    <div class="bar"><button>发放凭证</button></div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const showIssue = ref(false)
const appt = ref(false)
</script>
<style scoped>
.bar { position: fixed; bottom: 0; left: 0; right: 0; }
</style>`,
    expect: { g10: 'FAIL' }
  },
  {
    name: 'G10 正向：底栏条件关联弹层状态 showIssue → PASS',
    vue: `<template>
  <div class="page">
    <CredentialIssuePage v-if="showIssue" />
    <div v-if="appt && !showIssue" class="bar"><button>发放凭证</button></div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const showIssue = ref(false)
const appt = ref(false)
</script>
<style scoped>
.bar { position: fixed; bottom: 0; left: 0; right: 0; }
</style>`,
    expect: { g10: 'PASS' }
  },
  {
    name: 'G10 存疑：裸 Popup、状态 let 声明未识别 → WARN（不得 PASS）',
    vue: `<template>
  <div class="page">
    <Popup />
    <div v-if="appt" class="bar"><button>发放凭证</button></div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
let showIssue = ref(false)
const appt = ref(false)
</script>
<style scoped>
.bar { position: fixed; bottom: 0; left: 0; right: 0; }
</style>`,
    expect: { g10: 'WARN' }
  }
]

const runChecker = (targetDir) => {
  const res = spawnSync(process.execPath, [CHECKER, '--target', targetDir, '--json'], { encoding: 'utf8' })
  if (res.status === 2) {
    throw new Error(`门禁目标路径无效：${targetDir}\n${res.stderr || ''}`)
  }
  try {
    return JSON.parse(res.stdout)
  } catch (e) {
    throw new Error(`门禁 JSON 解析失败：${e.message}\n${res.stdout}\n${res.stderr || ''}`)
  }
}

/** 取某 gate 下指定关键词的结果条目 */
const pick = (results, gate, keyword) => results.filter((r) => r.gate === gate && (!keyword || r.message.includes(keyword)))

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-selftest-'))
let passed = 0
const failures = []

try {
  for (const c of cases) {
    const dir = path.join(tmpRoot, `case-${passed + 1}`)
    fs.mkdirSync(path.join(dir, 'src', 'pages'), { recursive: true })
    fs.writeFileSync(path.join(dir, 'src', 'pages', 'Page.vue'), c.vue)

    const out = runChecker(dir)
    const results = out.results || []

    const g9frame = pick(results, 'G9 素材来源', '自绘取景框')
    const g10 = pick(results, 'G10 弹层叠放')

    let ok = true
    const detail = []

    if (c.expect.g9) {
      const level = g9frame.length ? g9frame[0].level : 'PASS'
      if (c.expect.g9 === 'NOT_FAIL') {
        ok = level !== 'FAIL'
      } else {
        ok = level === c.expect.g9
      }
      detail.push(`G9=${level}`)
    }
    if (c.expect.g10) {
      const level = g10.length ? g10[0].level : 'PASS'
      ok = level === c.expect.g10
      detail.push(`G10=${level}`)
    }

    if (ok) {
      passed += 1
      console.log(`[  OK  ] ${c.name}（${detail.join('，')}）`)
    } else {
      failures.push(`${c.name}（期望 ${JSON.stringify(c.expect)}，实际 ${detail.join('，')}）`)
      console.log(`[ FAIL ] ${c.name}（期望 ${JSON.stringify(c.expect)}，实际 ${detail.join('，')}）`)
    }
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true })
}

console.log(`\n自检结果：${failures.length ? 'FAIL' : 'PASS'}（通过 ${passed} / 共 ${cases.length}）`)
if (failures.length) {
  console.log('未通过用例：')
  failures.forEach((f) => console.log(`  - ${f}`))
  process.exit(1)
}
