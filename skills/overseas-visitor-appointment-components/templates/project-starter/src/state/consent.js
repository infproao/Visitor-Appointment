// 同行人授权(个人数据同意)进度的演示状态。
// 口径(2026-12-02 用户确认):
// · 「已授权 x / y」中 y = 同行人数(不含主访客),主访客在填报时已授权;
// · 同行人用同一条链接(分享授权地址)进入确认同行页,选自己的名字完成授权;
// · 未授权的同行人在安保入园名单里不可选(需补授权)。
// 全部为 mock,存 localStorage;演示入口页「重置」可恢复。
import { reactive, watch } from 'vue'
const KEY = 'hisense-visitor-demo-consent-v1'
const NAMES = ['何枢', '孙楠', '吴恒', '郑新', '钱佳仪', '何引琪', '周伟林', '赵英艳', '赵学海', '冯修岚']
// 第 i 位(1 = 主访客)的姓名:主访客用预约人,其余用演示姓名池
export function personName(appt, i) {
  return i === 1 ? appt.visitor : (NAMES[i - 1] || `同行人${i}`)
}
const idOf = (number, i) => `${number}-${i}`
// 初始:哪些同行人(按序号,2 起)还没授权
function seed() {
  const n = i => `VS20260301${i}`
  return {
    unauthorized: {
      [n('001')]: [idOf(n('001'), 6), idOf(n('001'), 9)], // 10 人:同行人 9,已授权 7 → 7 / 9
      [n('002')]: [idOf(n('002'), 4)],
      [n('005')]: [], // 6 人:全部已授权 → 绿色
      [n('009')]: [idOf(n('009'), 2), idOf(n('009'), 3), idOf(n('009'), 4)],
      [n('010')]: [idOf(n('010'), 2)] // 2 人:0 / 1
    }
  }
}
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.unauthorized) return v } catch { /* 忽略 */ }
  return seed()
}
export const consent = reactive(load())
watch(consent, value => { try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* 隐私模式忽略 */ } }, { deep: true })
export function resetConsent() { consent.unauthorized = seed().unauthorized }
export const unauthorizedIds = number => consent.unauthorized[number] || []
export const isAuthorized = (number, id) => !unauthorizedIds(number).includes(id)
// 同行人名单(不含主访客):[{ id, name, authorized }]
export function companionList(appt) {
  return Array.from({ length: Math.max(0, appt.people - 1) }, (_, k) => {
    const i = k + 2
    const id = idOf(appt.number, i)
    return { id, name: personName(appt, i), authorized: isAuthorized(appt.number, id) }
  })
}
export function progressOf(appt) {
  const list = companionList(appt)
  return { done: list.filter(c => c.authorized).length, total: list.length }
}
// 只在有同行人、预约有效(已通过 / 审批中)且来访日期不早于今天时展示
export const consentVisible = appt => !!appt && appt.people > 1 && ['approved', 'approving'].includes(appt.status) && appt.offset >= 0
export function markAuthorized(number, id) {
  consent.unauthorized[number] = unauthorizedIds(number).filter(x => x !== id)
}
// 分享授权地址:同一条链接发给所有同行人。优先调系统分享,不支持时复制到剪贴板。
export async function shareAuthLink(appt) {
  const url = `${window.location.href.split('#')[0]}#/companion?no=${appt.number}`
  try {
    // 手机端调系统分享面板;桌面浏览器(演示)直接复制链接
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      await navigator.share({ title: appt.cardTitle, text: '同行人须完成个人数据同意后方可入园', url })
      return 'shared'
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled'
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url)
      return 'copied'
    }
  } catch { /* 落到 failed */ }
  return 'failed'
}
