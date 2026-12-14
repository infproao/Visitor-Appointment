// 本地打包 skill 发布包：把 skill 仓库根目录的发布内容打成 zip，再输出为 public/visitor-skill-package.bin
// 只打包，不发布、不上传；产物不进 git（.gitignore 已忽略 *.bin 与 public/visitor-skill-package.bin）
// 说明：自己写 zip（deflate + UTF-8 文件名标记），避免系统 zip 对中文文件名不置 UTF-8 标志导致解压乱码
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const starterDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const skillRoot = path.resolve(starterDir, '../..')
const outFile = path.join(starterDir, 'public', 'visitor-skill-package.bin')

// zip 内顶层目录名：与 skill 包标识保持一致，下载方解压后直接看到该目录
const TOP = 'overseas-visitor-appointment-components'

// 顶层收录项：只收发布所需内容；examples 为参考样例，随包分发，不参与构建
const INCLUDE_TOP = ['SKILL.md', 'README.md', 'references', 'flat-mode', 'templates', 'examples']

// 任意层级都排除的目录名 / 文件
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'dist-single', '.DS_Store'])
const isSkippedFile = (name) => name.endsWith('.bin') || name === '.DS_Store' || name === '.DS_Store'

const entries = []

function walk(absDir, relDir) {
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (isSkippedFile(entry.name)) continue
    const abs = path.join(absDir, entry.name)
    const rel = `${relDir}/${entry.name}`
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      walk(abs, rel)
    } else if (entry.isFile()) {
      entries.push({ abs, name: `${TOP}/${rel}`, mtime: fs.statSync(abs).mtime })
    }
  }
}

for (const item of INCLUDE_TOP) {
  const abs = path.join(skillRoot, item)
  if (!fs.existsSync(abs)) {
    console.error(`[package:skill] 缺少发布内容：${item}`)
    process.exit(1)
  }
  const stat = fs.statSync(abs)
  if (stat.isDirectory()) walk(abs, item)
  else entries.push({ abs, name: `${TOP}/${item}`, mtime: stat.mtime })
}

// ---- 最小 zip 写入器（deflate，UTF-8 名字置 bit 11）----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[i] = c >>> 0
  }
  return t
})()

const crc32 = (buf) => {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

const dosTime = (d) => {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2)
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  return { time, date }
}

const locals = []
const centrals = []
let offset = 0

for (const e of entries) {
  const raw = fs.readFileSync(e.abs)
  const deflated = zlib.deflateRawSync(raw, { level: 9 })
  const useDeflate = deflated.length < raw.length
  const data = useDeflate ? deflated : raw
  const method = useDeflate ? 8 : 0
  const crc = crc32(raw)
  const nameBuf = Buffer.from(e.name, 'utf8')
  const { time, date } = dosTime(e.mtime)
  const flags = 0x0800 // UTF-8 文件名

  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(20, 4)
  local.writeUInt16LE(flags, 6)
  local.writeUInt16LE(method, 8)
  local.writeUInt16LE(time, 10)
  local.writeUInt16LE(date, 12)
  local.writeUInt32LE(crc, 14)
  local.writeUInt32LE(data.length, 18)
  local.writeUInt32LE(raw.length, 22)
  local.writeUInt16LE(nameBuf.length, 26)
  local.writeUInt16LE(0, 28)

  locals.push(local, nameBuf, data)

  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0)
  central.writeUInt16LE(20, 4)
  central.writeUInt16LE(20, 6)
  central.writeUInt16LE(flags, 8)
  central.writeUInt16LE(method, 10)
  central.writeUInt16LE(time, 12)
  central.writeUInt16LE(date, 14)
  central.writeUInt32LE(crc, 16)
  central.writeUInt32LE(data.length, 20)
  central.writeUInt32LE(raw.length, 24)
  central.writeUInt16LE(nameBuf.length, 28)
  central.writeUInt16LE(0, 30)
  central.writeUInt16LE(0, 32)
  central.writeUInt16LE(0, 34)
  central.writeUInt16LE(0, 36)
  central.writeUInt32LE(0, 38)
  central.writeUInt32LE(offset, 42)
  centrals.push(central, nameBuf)

  offset += local.length + nameBuf.length + data.length
}

const centralBuf = Buffer.concat(centrals)
const eocd = Buffer.alloc(22)
eocd.writeUInt32LE(0x06054b50, 0)
eocd.writeUInt16LE(0, 4)
eocd.writeUInt16LE(0, 6)
eocd.writeUInt16LE(entries.length, 8)
eocd.writeUInt16LE(entries.length, 10)
eocd.writeUInt32LE(centralBuf.length, 12)
eocd.writeUInt32LE(offset, 16)
eocd.writeUInt16LE(0, 20)

const zipBuf = Buffer.concat([...locals, centralBuf, eocd])
fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, zipBuf)

const mb = (zipBuf.length / 1024 / 1024).toFixed(2)
console.log(`[package:skill] 已生成 ${path.relative(skillRoot, outFile)}`)
console.log(`[package:skill] 文件数 ${entries.length}，字节数 ${zipBuf.length}（${mb} MB）`)
console.log(`[package:skill] zip 顶层目录：${TOP}/`)
console.log('[package:skill] 仅本地打包，未发布、未上传；新克隆仓库需先执行本命令再启动 serve.mjs')
