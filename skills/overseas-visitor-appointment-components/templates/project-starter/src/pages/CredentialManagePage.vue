<template>
  <!-- 凭证管理(线框图 B2):入口 = 预约单详情「凭证管理」。
       展示凭证编号、凭证状态、最后动作(时间、操作人、动作);没发或没发满的卡在这里补发。
       回收凭证弹层本轮未沉淀,本页不提供回收入口。 -->
  <main class="cm-page">
    <SecurityHeader title="凭证管理" @back="back" @close="back" />
    <section class="cm-body">
      <article class="cm-sum">
        <span>入园 <strong>{{ entered }}</strong></span>
        <span>已发 <strong>{{ issued }}</strong></span>
        <span>使用中 <strong>{{ using }}</strong></span>
        <span>待发 <strong>{{ pending }}</strong></span>
      </article>
      <p v-if="!rows.length" class="cm-empty">还没有发放过凭证</p>
      <article v-for="row in rows" :key="row.no + row.last" class="cm-row">
        <div class="cm-row__top">
          <strong>No.{{ row.no }}</strong>
          <Tag :label="row.statusLabel" :status="row.status === 'bound' ? 'success' : row.status === 'available' ? 'neutral' : 'danger'" />
        </div>
        <span class="cm-row__last">{{ row.last }}</span>
      </article>
    </section>
    <div class="cm-bar">
      <Button label="补发凭证" tone="teal" :form="pending ? 'solid' : 'disabled'" @click="toIssue" />
    </div>
  </main>
</template>
<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from '../components/figma/Button.vue'
import SecurityHeader from '../components/figma/SecurityHeader.vue'
import Tag from '../components/figma/Tag.vue'
import { findAppointment } from '../mock/data.js'
import { boundCards, cardRows, enteredCount, issuedCount, pendingCount } from '../state/credentials.js'
const route = useRoute()
const router = useRouter()
const appt = findAppointment(route.query.no)
if (!appt) router.replace('/security/entry')
const number = appt ? appt.number : ''
const entered = computed(() => enteredCount(number))
const issued = computed(() => issuedCount(number))
const using = computed(() => boundCards(number).length)
// 口径:待发 = 累计入园人数 − 累计已发;使用中 = 当前仍绑定的张数(回收后归零,待发不会因此变大)
const pending = computed(() => pendingCount(number))
const rows = computed(() => cardRows(number))
function back() { router.replace({ path: '/security/detail', query: { no: number } }) }
function toIssue() { router.push({ path: '/security/issue', query: { no: number } }) }
</script>
<style scoped>
.cm-page { width: 100%; max-width: 375px; min-height: 812px; margin: 0 auto; background: #F2F3F5; }
.cm-body { padding: 16px 16px 88px; display: flex; flex-direction: column; gap: 12px; }
.cm-sum { padding: 16px; box-sizing: border-box; border-radius: 12px; display: flex; justify-content: space-between; gap: 8px; background: #FFFFFF; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cm-sum strong { color: #1D2129; font-weight: 600; }
.cm-empty { margin: 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cm-row { padding: 12px 16px; box-sizing: border-box; border-radius: 12px; display: flex; flex-direction: column; gap: 4px; background: #FFFFFF; }
.cm-row__top { display: flex; align-items: center; justify-content: space-between; color: #1D2129; font: 600 16px/24px "PingFang SC", sans-serif; }
.cm-row__last { color: #86909C; font: 400 12px/18px "PingFang SC", sans-serif; }
.cm-bar { position: fixed; left: 50%; bottom: 0; z-index: 5; width: 375px; max-width: 100%; padding: 8px 16px; box-sizing: border-box; display: flex; gap: 12px; transform: translateX(-50%); background: #FFFFFF; box-shadow: 0 -1px 0 #E5E6EB; }
</style>
