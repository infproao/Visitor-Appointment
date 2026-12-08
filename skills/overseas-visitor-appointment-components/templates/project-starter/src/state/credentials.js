// 凭证(访客卡)发放与回收的演示状态。依据线框图「线框图_发放凭证_最新需求.html」:
// · 卡绑定预约单(单号),一人一张,应发 = 已入园人数 − 已绑定张数
// · 发卡和收卡只保留扫码;误发的卡「解绑」,系统不记录为回收事件
// · 回收页一次只处理一个预约单,扫到别的预约单的卡仅提示;不记录离园人数
// · 少卡可当场标记「丢失 / 损坏」(对齐 PRD 凭证状态)
// 全部为 mock,存 localStorage,「重置演示数据」可恢复。
import { reactive, watch } from 'vue'
import { parkOf } from '../mock/data.js'
import { isAuthorized, personName, resetConsent } from './consent.js'
const KEY = 'hisense-visitor-demo-credentials-v1'
export const OPERATOR = '李彤达'
// 卡号规则(演示占位):01xx = 泰国园区一,03xx = 泰国园区二;其余视为无效二维码
export const CARD_PARK = { '01': 'TH01', '03': 'TH02' }
const STATE_LABEL = { bound: '绑定中', available: '可用', lost: '丢失', damaged: '损坏', disabled: '停用' }
export const stateLabel = key => STATE_LABEL[key] || key
const pad2 = n => String(n).padStart(2, '0')
const nowText = () => { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}` }
function seed() {
  return {
    // 全局异常状态的卡(演示扫码异常用)
    cardState: { '0190': 'damaged', '0191': 'lost', '0192': 'disabled' },
    appts: {
      // 李四等 4 人:已入园、已发 4 张,用来演示「扫到其他预约单的卡」
      VS20260301002: {
        entered: ['VS20260301002-1', 'VS20260301002-2', 'VS20260301002-3', 'VS20260301002-4'],
        cards: ['0151', '0152', '0153', '0154'].map((no, i) => ({ no, status: 'bound', issuedAt: `09:1${i}`, recycledAt: '', marked: '' })),
        records: [
          { id: 's1', type: 'entry', time: '09:05', count: 4, names: ['李四', '同行人2', '同行人3', '同行人4'], cardNos: ['0151', '0152', '0153', '0154'], issueTime: '09:14' }
        ]
      }
    }
  }
}
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.appts) return v } catch { /* 忽略 */ }
  return seed()
}
export const store = reactive(load())
watch(store, value => { try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* 隐私模式忽略 */ } }, { deep: true })
export function resetCredentials() {
  const fresh = seed()
  store.cardState = fresh.cardState
  store.appts = fresh.appts
  resetConsent()
}
export function ensure(number) {
  if (!store.appts[number]) store.appts[number] = { entered: [], cards: [], records: [] }
  return store.appts[number]
}
// ---- 入园名单(供入园浮层使用)
export function rosterOf(appt) {
  const rec = store.appts[appt.number]
  const entered = new Set(rec ? rec.entered : [])
  return Array.from({ length: appt.people }, (_, i) => {
    const id = `${appt.number}-${i + 1}`
    const name = personName(appt, i + 1)
    const unauth = i > 0 && !isAuthorized(appt.number, id) // 同行人还没完成授权 = 未认证,需补同意授权
    const tags = []
    if (i === 0) tags.push({ label: '主', status: 'neutral', variant: 'soft' })
    if (entered.has(id)) tags.push({ label: '已入园', status: 'entered' })
    else if (unauth) tags.push({ label: '未认证', status: 'neutral' })
    else tags.push({ label: '已认证', status: 'approved' })
    return { id, name, idNo: unauth ? '' : `12345678901${pad2(20 + i)}`, hint: unauth ? '补同意授权' : '', tags }
  })
}
export function enterPeople(appt, ids, names) {
  const rec = ensure(appt.number)
  rec.entered.push(...ids.filter(id => !rec.entered.includes(id)))
  rec.records.push({ id: `e${Date.now()}`, type: 'entry', time: nowText(), count: ids.length, names, cardNos: [], issueTime: '' })
}
// ---- 统计
export const enteredCount = number => (store.appts[number] ? store.appts[number].entered.length : 0)
export const issuedCount = number => (store.appts[number] ? store.appts[number].cards.length : 0)
export const pendingCount = number => Math.max(0, enteredCount(number) - issuedCount(number))
export const boundCards = number => (store.appts[number] ? store.appts[number].cards.filter(c => c.status === 'bound') : [])
export function recordsOf(number) {
  return store.appts[number] ? [...store.appts[number].records].reverse() : []
}
// ---- 卡的归属 / 状态
function findBound(no) {
  for (const [number, rec] of Object.entries(store.appts)) {
    if (rec.cards.some(c => c.no === no && c.status === 'bound')) return number
  }
  return ''
}
export const parkOfCard = no => CARD_PARK[String(no).slice(0, 2)] || ''
const validNo = no => /^\d{4}$/.test(no) && !!parkOfCard(no)
// 下一张可用的卡(演示用)
export function nextAvailable(parkValue) {
  const prefix = Object.keys(CARD_PARK).find(k => CARD_PARK[k] === parkValue)
  for (let i = 1; i < 90; i++) {
    const no = `${prefix}${pad2(i)}`
    if (!store.cardState[no] && !findBound(no)) return no
  }
  return ''
}
export function cardStatusIn(number, no) {
  const c = store.appts[number] && store.appts[number].cards.find(x => x.no === no)
  if (!c) return ''
  if (c.status === 'recycled') return 'available'
  return c.status // bound / lost / damaged
}
// ---- 发放(只扫码)
// 返回 { ok:true } 或 { ok:false, title, message }
export function issueCard(appt, no) {
  const rec = ensure(appt.number)
  if (!validNo(no)) return { ok: false, title: '提示', message: '无效的凭证二维码,请确认后重试' }
  const cardPark = parkOfCard(no)
  if (cardPark !== appt.park) {
    return { ok: false, title: '非本园区凭证', message: `该凭证属于「${parkOf(cardPark).label}」,不能在「${appt.parkLabel}」发放` }
  }
  if (findBound(no)) return { ok: false, title: '提示', message: '该凭证已发放,无法发放' }
  const st = store.cardState[no]
  if (st) return { ok: false, title: '提示', message: `该凭证已${stateLabel(st) === '停用' ? '停用' : stateLabel(st)},无法发放` }
  if (pendingCount(appt.number) <= 0) {
    return { ok: false, title: '提示', message: `本预约单已发满(${issuedCount(appt.number)}/${enteredCount(appt.number)})` }
  }
  rec.cards.push({ no, status: 'bound', issuedAt: nowText(), recycledAt: '', marked: '' })
  return { ok: true }
}
// 解绑:只解除卡与预约单的绑定,卡恢复可用;不记录为回收事件(不写回收记录)
export function unbindCard(number, no) {
  const rec = store.appts[number]
  if (!rec) return
  rec.cards = rec.cards.filter(c => !(c.no === no && c.status === 'bound'))
  rec.records.forEach(r => { if (r.cardNos) r.cardNos = r.cardNos.filter(x => x !== no) })
}
// 发放凭证挂在入园记录上(出入记录里入园(8)旁的「发放凭证(8)」标签);没有入园记录时不单独成条
export function addIssueRecord(number, nos) {
  if (!nos.length) return
  const rec = ensure(number)
  const entries = rec.records.filter(r => r.type === 'entry')
  const target = entries[entries.length - 1]
  if (target) {
    target.cardNos = [...(target.cardNos || []), ...nos]
    target.issueTime = nowText()
  } else {
    rec.records.push({ id: `e${Date.now()}`, type: 'entry', time: nowText(), count: 0, names: [], cardNos: [...nos], issueTime: nowText() })
  }
}
// 回收:每扫一张立即生效(卡恢复可用),关闭页面时再写一条「回收凭证」记录
export function recycleCard(number, no) {
  const rec = store.appts[number]
  const card = rec && rec.cards.find(c => c.no === no && c.status === 'bound')
  if (card) { card.status = 'recycled'; card.recycledAt = nowText() }
}
export function markCards(number, marks) {
  const rec = store.appts[number]
  if (!rec) return
  const time = nowText()
  marks.forEach(m => {
    const card = rec.cards.find(c => c.no === m.no && c.status === 'bound')
    if (card) { card.status = m.state; card.marked = time; card.markReason = m.reason || ''; store.cardState[m.no] = m.state }
  })
}
export function addRecycleRecord(number, scanned, marks) {
  if (!scanned.length && !marks.length) return
  ensure(number).records.push({ id: `r${Date.now()}`, type: 'recycle', time: nowText(), count: scanned.length, nos: [...scanned], marked: marks.map(m => ({ ...m })) })
}
// 当前卡状态(本单内最近一次):bound / recycled / lost / damaged
export function cardNowStatus(number, no) {
  const rec = store.appts[number]
  const card = rec && rec.cards.filter(c => c.no === no).pop()
  return card ? card.status : 'bound'
}
// ---- 回收(只扫码,一次一个预约单)
// 返回 { ok:true } | { ok:false, kind:'error'|'other', title, message }
export function recycleScan(appt, no, scanned) {
  if (!validNo(no)) return { ok: false, kind: 'error', title: '提示', message: '无效的二维码,请确认后重试' }
  const cardPark = parkOfCard(no)
  if (cardPark !== appt.park) {
    return { ok: false, kind: 'error', title: '非本园区凭证', message: `该凭证属于「${parkOf(cardPark).label}」,不能在「${appt.parkLabel}」回收` }
  }
  if (scanned.includes(no)) return { ok: false, kind: 'error', title: '提示', message: '该凭证已回收' }
  const owner = findBound(no)
  if (owner === appt.number) return { ok: true }
  if (owner) {
    return { ok: false, kind: 'other', title: '该凭证属于其他预约单', message: `No.${no} 属于 ${owner},不能在本单回收。请先完成或退出本页,再从列表页扫这张卡进入对应预约单。` }
  }
  const st = store.cardState[no]
  if (st) return { ok: false, kind: 'error', title: '提示', message: `凭证${no}状态为${stateLabel(st)},请在管理后台处理` }
  // 在本单里的非绑定卡:已回收过
  if (store.appts[appt.number] && store.appts[appt.number].cards.some(c => c.no === no)) {
    return { ok: false, kind: 'error', title: '提示', message: '该凭证已回收' }
  }
  return { ok: false, kind: 'error', title: `凭证 No.${no} 未发放`, message: '该凭证没有绑定任何预约单,无法回收' }
}
// 根据卡号找所属预约单(列表页扫卡进入回收页用)
export function ownerOfCard(no) {
  if (!validNo(no)) return { error: '无效的二维码,请确认后重试' }
  const owner = findBound(no)
  if (!owner) {
    const st = store.cardState[no]
    return { error: st ? `凭证${no}状态为${stateLabel(st)},请在管理后台处理` : `凭证 No.${no} 未发放,无法回收` }
  }
  return { number: owner }
}
// 确认回收:scanned 变为已回收(卡恢复可用);marks = [{no,state:'lost'|'damaged'}] 变为丢失 / 损坏
export function confirmRecycle(number, scanned, marks) {
  const rec = ensure(number)
  const time = nowText()
  rec.cards.forEach(card => {
    if (card.status !== 'bound') return
    if (scanned.includes(card.no)) { card.status = 'recycled'; card.recycledAt = time }
    const mark = marks.find(m => m.no === card.no)
    if (mark) { card.status = mark.state; card.marked = time; store.cardState[card.no] = mark.state }
  })
  rec.records.push({ id: `r${Date.now()}`, type: 'recycle', time, count: scanned.length, nos: [...scanned], marked: marks.map(m => ({ ...m })) })
}
// 凭证管理列表(每张卡一行:卡号 / 状态 / 最后动作)
export function cardRows(number) {
  const rec = store.appts[number]
  if (!rec) return []
  return [...rec.cards].reverse().map(c => {
    let status = c.status === 'recycled' ? 'available' : c.status
    let last = `发放 · ${c.issuedAt} · ${OPERATOR}`
    if (c.status === 'recycled') last = `回收 · ${c.recycledAt} · ${OPERATOR}`
    if (c.status === 'lost' || c.status === 'damaged') last = `标记${stateLabel(c.status)} · ${c.marked} · ${OPERATOR}`
    return { no: c.no, status, statusLabel: stateLabel(status), last }
  })
}
