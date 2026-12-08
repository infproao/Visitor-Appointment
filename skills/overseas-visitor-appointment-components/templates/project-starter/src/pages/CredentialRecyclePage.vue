<template>
  <!-- 回收凭证(底部弹层,叠在预约单详情之上;样式参考用户 2026-12-01 截图):
       只保留扫码,每扫一张立即回收(卡恢复可用);回收页一次只处理一个预约单,扫到其他预约单的卡仅弹窗提示;
       不记录离园人数,没有「已核查」确认,没有确认按钮:关闭(✕)即结束,未回收的卡不足时关闭会弹窗提示;
       少卡时可标记「丢失 / 损坏」(对齐 PRD 凭证状态)。 -->
  <div class="recycle-root">
    <Popup :show="stage === 'page'" title="回收凭证" @update:show="onSheet">
      <div class="cs">
        <article class="cs-card">
          <h3 class="cs-title">扫码回收凭证</h3>
          <ScanIllustration />
          <Button label="扫码回收下一张" tone="teal" form="solid" size="large" @click="stage = 'scan'" />
          <div v-if="missing.length" class="cs-mark"><Button :label="`标记未归还(${missing.length})`" tone="teal" form="outline" size="large" @click="openMark" /></div>
          <p class="cs-count">已回收 {{ scanned.length }} / 已发 {{ total }}</p>
          <div class="cs-bar"><i :style="{ width: percent + '%' }"></i></div>
        </article>
        <h4 class="cs-sub">已回收 {{ scanned.length }}</h4>
        <div v-for="row in rows" :key="row.no" class="cs-row">
          <span>{{ row.no }}</span>
          <Tag :label="row.label" :status="row.status" />
        </div>
      </div>
    </Popup>
    <div v-if="stage === 'scan'" class="cs-scan">
      <CredentialScan :options="mockOptions" :loading="loading" hint="扫一张归还的卡" @close="stage = 'page'" @pick="onPick" />
    </div>
    <Popup v-model:show="showMark" title="标记未归还">
      <div class="mark-list">
        <p class="mark-hint">每张卡选一个状态,并填写说明原因</p>
        <article v-for="no in missing" :key="no" class="mark-row">
          <strong>{{ no }}</strong>
          <div class="mark-pick">
            <Button label="丢失" tone="teal" :form="draft[no] === 'lost' ? 'solid' : 'outline'" size="small" :block="false" @click="draft[no] = 'lost'" />
            <Button label="损坏" tone="teal" :form="draft[no] === 'damaged' ? 'solid' : 'outline'" size="small" :block="false" @click="draft[no] = 'damaged'" />
          </div>
        </article>
        <!-- 说明原因:必填,多行输入,整批卡共用一条说明 -->
        <article class="mark-reason">
          <Field v-model="markReason" label="说明原因" placeholder="请说明卡丢失 / 损坏的原因" textarea required :maxlength="200" :error="markError" />
        </article>
      </div>
      <div class="popup-actions">
        <Button label="不标记" tone="teal" form="outline" @click="showMark = false" />
        <Button label="确认标记" tone="teal" form="solid" @click="applyMark" />
      </div>
    </Popup>
    <TopToast ref="toast" />
    <Dialog v-model:show="dlg.show" :title="dlg.title" :message="dlg.message" confirm-text="知道了" :show-cancel="false" />
    <Dialog v-model:show="unfinished" title="还有凭证未回收" :message="`还有 ${missing.length} 张凭证未回收,可稍后再回收,或标记为丢失 / 损坏。`" cancel-text="继续回收" confirm-text="确认" @confirm="finish" />
  </div>
</template>
<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import Button from '../components/figma/Button.vue'
import Dialog from '../components/figma/Dialog.vue'
import Field from '../components/figma/Field.vue'
import Popup from '../components/figma/Popup.vue'
import Tag from '../components/figma/Tag.vue'
import CredentialScan from './CredentialScan.vue'
import ScanIllustration from './ScanIllustration.vue'
import TopToast from '../components/figma/TopToast.vue'
import { findAppointment } from '../mock/data.js'
import { addRecycleRecord, boundCards, markCards, nextAvailable, recycleCard, recycleScan, store } from '../state/credentials.js'
const props = defineProps({
  number: { type: String, required: true },
  // 从列表页扫一张归还的卡进入时,这张卡已识别,直接记为已回收
  firstCard: { type: String, default: '' }
})
const emit = defineEmits(['close'])
const appt = findAppointment(props.number)
const stage = ref(props.firstCard ? 'page' : 'scan')
const loading = ref(false)
const toast = ref(null)
const dlg = reactive({ show: false, title: '', message: '' })
const unfinished = ref(false)
const showMark = ref(false)
const draft = reactive({})
const markReason = ref('')
const markError = ref('')
// 进入页面时本单已发且未回收的卡
const ownNos = boundCards(props.number).map(c => c.no)
const total = ownNos.length
const scanned = ref([])
const marks = ref([]) // [{ no, state }]
let saved = false
const percent = computed(() => (total ? Math.round((scanned.value.length / total) * 100) : 0))
const missing = computed(() => ownNos.filter(no => !scanned.value.includes(no) && !marks.value.some(m => m.no === no)))
const rows = computed(() => [
  ...scanned.value.map(no => ({ no, label: '已回收', status: 'success' })),
  ...marks.value.map(m => ({ no: m.no, label: m.state === 'lost' ? '丢失' : '损坏', status: 'danger' })),
  ...missing.value.map(no => ({ no, label: '绑定中', status: 'expired' }))
])
// 模拟扫码场景:正常 + 其他预约单(仅提示)+ 各类异常
const mockOptions = computed(() => {
  const nextOwn = missing.value[0]
  const otherRec = Object.entries(store.appts).find(([n, r]) => n !== props.number && r.cards.some(c => c.status === 'bound'))
  const otherNo = otherRec ? otherRec[1].cards.find(c => c.status === 'bound').no : '0151'
  const free = nextAvailable(appt.park)
  const options = []
  options.push(nextOwn ? { text: `正常:本单下一张未收的卡 ${nextOwn}`, value: nextOwn } : { text: '本单的卡已全部处理完', value: '__NONE__' })
  options.push({ text: `其他预约单的卡 ${otherNo}(仅提示)`, value: otherNo })
  options.push({ text: `未发放的卡 ${free}`, value: free })
  options.push({ text: `非本园区凭证 ${appt.park === 'TH01' ? '0301' : '0101'}`, value: appt.park === 'TH01' ? '0301' : '0101' })
  if (scanned.value.length) options.push({ text: `重复扫同一张 ${scanned.value[0]}`, value: scanned.value[0] })
  options.push({ text: '凭证状态损坏 0190', value: '0190' })
  options.push({ text: '无效二维码(非本系统生成)', value: 'FOREIGN-QR-9981' })
  return options
})
// 返回 true = 本单的卡已全部处理完,已直接关闭
function accept(no) {
  recycleCard(props.number, no)
  scanned.value.push(no)
  if (missing.value.length === 0) {
    finish('回收完成')
    return true
  }
  if (toast.value) toast.value.show(`${no}回收成功`)
  return false
}
onMounted(() => { if (props.firstCard && ownNos.includes(props.firstCard)) accept(props.firstCard) })
function onPick(no) {
  if (no === '__NONE__') return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    const result = recycleScan(appt, no, scanned.value)
    if (result.ok) {
      if (accept(no)) return // 扫到最后一张且校验通过:直接提示并关闭,不再回到回收页
      stage.value = 'page'
    } else {
      stage.value = 'page'
      dlg.title = result.title
      dlg.message = result.message
      dlg.show = true
    }
  }, 600)
}
function openMark() {
  missing.value.forEach(no => { draft[no] = draft[no] || 'lost' })
  markError.value = ''
  showMark.value = true
}
// 确认标记:立即生效,卡状态变为所选的丢失 / 损坏
function applyMark() {
  const reason = markReason.value.trim()
  if (!reason) {
    markError.value = '请填写说明原因'
    return
  }
  const picked = missing.value.map(no => ({ no, state: draft[no] || 'lost', reason }))
  markCards(props.number, picked)
  marks.value.push(...picked)
  showMark.value = false
}
// 关闭(✕ / 点遮罩):还有卡没收回时先提示
function onSheet(value) {
  if (value) return
  if (missing.value.length > 0) unfinished.value = true
  else finish()
}
function finish(message) {
  if (!saved) {
    saved = true
    addRecycleRecord(props.number, scanned.value, marks.value)
  }
  emit('close', { tab: scanned.value.length || marks.value.length ? 'record' : '', toast: typeof message === 'string' ? message : '' })
}
</script>
<style scoped>
.cs { min-height: calc(100vh - 80px - 64px - 16px); max-height: calc(100vh - 80px - 64px - 16px); overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.cs-card { padding: 16px; box-sizing: border-box; border-radius: 12px; background: #FFFFFF; }
.cs-title { margin: 0; color: #1D2129; font: 600 16px/24px "PingFang SC", sans-serif; }
.cs-mark { margin-top: 12px; }
.cs-count { margin: 12px 0 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-bar { height: 8px; margin-top: 8px; border-radius: 4px; background: #F2F3F5; }
.cs-bar i { display: block; height: 8px; border-radius: 4px; background: #23C343; }
.cs-sub { margin: 4px 0 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-row { min-height: 36px; display: flex; align-items: center; justify-content: space-between; color: #1D2129; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-scan { position: fixed; inset: 0; z-index: 1900; overflow-y: auto; background: #101214; }
.mark-list { max-height: calc(100vh - 80px - 64px - 16px - 60px); overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.mark-reason { padding: 4px 16px 8px; box-sizing: border-box; border-radius: 12px; background: #FFFFFF; }
.mark-reason :deep(.figma-field) { width: 100%; }
.mark-hint { margin: 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.mark-row { padding: 12px 16px; box-sizing: border-box; border-radius: 12px; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #FFFFFF; color: #1D2129; font: 600 16px/24px "PingFang SC", sans-serif; }
.mark-pick { display: flex; gap: 8px; }
</style>
