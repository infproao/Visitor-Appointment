<template>
  <!-- 发放凭证(底部弹层,叠在预约单详情之上;样式参考用户 2026-12-01 截图):
       入园成功弹窗点「发放凭证」或「凭证管理 → 补发」进入;只保留扫码(信鸿内置扫码,一次扫一张),每扫一张立即记录并绑定到预约单。
       没有「完成」按钮:关闭(✕)即结束;已发张数不足时,关闭会弹窗提示。
       误发的卡点「解绑」:只解除绑定,不记录为回收事件。 -->
  <div class="issue-root">
    <Popup :show="stage === 'page'" :title="isSupplement ? '补发凭证' : '发放凭证'" @update:show="onSheet">
      <div class="cs">
        <article class="cs-card">
          <p class="cs-info"><IconBox name="info" :size="16" color="#165DFF" />{{ infoText }}</p>
          <h3 class="cs-title">扫码绑定凭证</h3>
          <ScanIllustration />
          <Button v-if="!full" :label="isSupplement ? '扫码补发下一张' : '扫码发下一张'" tone="teal" form="solid" size="large" @click="stage = 'scan'" />
          <Button v-else :label="isSupplement ? '已补发完成' : '已发满'" form="disabled" size="large" />
          <p class="cs-count">{{ isSupplement ? `已补发 ${issuedNow.length} / 待补发 ${target}` : `已发 ${issuedNow.length} / 应发 ${target}` }}</p>
          <div class="cs-bar"><i :style="{ width: percent + '%' }"></i></div>
        </article>
        <h4 class="cs-sub">{{ isSupplement ? '已补发凭证' : '已发凭证' }} {{ issuedNow.length }}</h4>
        <div v-for="no in issuedList" :key="no" class="cs-row">
          <span>{{ no }}</span>
          <Button label="解绑" tone="teal" form="outline" size="small" :block="false" @click="askUnbind(no)" />
        </div>
      </div>
    </Popup>
    <div v-if="stage === 'scan'" class="cs-scan">
      <CredentialScan :options="mockOptions" :loading="loading" @close="stage = 'page'" @pick="onPick" />
    </div>
    <TopToast ref="toast" />
    <Dialog v-model:show="err.show" :title="err.title" :message="err.message" confirm-text="关闭" :show-cancel="false" />
    <Dialog v-model:show="unfinished" :title="isSupplement ? '还有凭证未补发' : '还有凭证未发放'" :message="`还有 ${target - issuedNow.length} 张凭证未${isSupplement ? '补发' : '发放'},可稍后在凭证管理中补发。`" :cancel-text="isSupplement ? '继续补发' : '继续发放'" confirm-text="确认" @confirm="finish" />
    <Dialog v-model:show="unbind.show" :title="`解绑 ${unbind.no}?`" message="解绑后该卡与本预约单脱离,可重新发放。" cancel-text="取消" confirm-text="解绑" @confirm="doUnbind" />
  </div>
</template>
<script setup>
import { computed, reactive, ref } from 'vue'
import Button from '../components/figma/Button.vue'
import Dialog from '../components/figma/Dialog.vue'
import IconBox from '../components/figma/IconBox.vue'
import Popup from '../components/figma/Popup.vue'
import CredentialScan from './CredentialScan.vue'
import ScanIllustration from './ScanIllustration.vue'
import TopToast from './TopToast.vue'
import { findAppointment, parkOf } from '../mock/data.js'
import { addIssueRecord, enteredCount, ensure, issueCard, issuedCount, nextAvailable, pendingCount, store, unbindCard } from '../state/credentials.js'
const props = defineProps({ number: { type: String, required: true } })
const emit = defineEmits(['close'])
const appt = findAppointment(props.number)
ensure(props.number)
const stage = ref('scan') // 入口直接进入扫码;点 ✕ 回到发放页
const loading = ref(false)
const toast = ref(null)
const err = reactive({ show: false, title: '', message: '' })
const unfinished = ref(false)
const unbind = reactive({ show: false, no: '' })
const issuedBefore = issuedCount(props.number)
// 之前已发过卡,这次是补发(从「凭证管理 → 补发凭证」进入)
const isSupplement = issuedBefore > 0
// 本次要发的张数 = 进入页面时的待发张数
const target = ref(pendingCount(props.number))
const issuedNow = ref([])
let saved = false
const full = computed(() => issuedNow.value.length >= target.value || pendingCount(props.number) <= 0)
const percent = computed(() => (target.value ? Math.round((issuedNow.value.length / target.value) * 100) : 0))
const issuedList = computed(() => [...issuedNow.value].reverse())
const infoText = computed(() => (isSupplement
  ? `需补发 ${target.value} 张(入园 ${enteredCount(props.number)} 人,已发 ${issuedBefore} 张)`
  : `本次入园 ${enteredCount(props.number)} 人,需发放 ${target.value} 张`))
// 模拟扫码场景:正常 + 各类异常(文案沿用 PRD 3.4 / 新增「已发满」)
const mockOptions = computed(() => {
  const next = nextAvailable(appt.park)
  const other = appt.park === 'TH01' ? '0301' : '0101'
  const bound = Object.values(store.appts).flatMap(r => r.cards).find(c => c.status === 'bound')
  return [
    { text: `正常:下一张可用的卡 ${next}`, value: next },
    { text: `非本园区凭证 ${other}(${parkOf(appt.park === 'TH01' ? 'TH02' : 'TH01').label})`, value: other },
    { text: `该凭证已发放 ${bound ? bound.no : '0151'}`, value: bound ? bound.no : '0151' },
    { text: '凭证状态损坏 0190', value: '0190' },
    { text: '凭证状态丢失 0191', value: '0191' },
    { text: '无效二维码(非本系统生成)', value: 'FOREIGN-QR-9981' }
  ]
})
function onPick(no) {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    const result = issueCard(appt, no)
    if (result.ok) {
      issuedNow.value.push(no)
      // 扫到最后一张且校验通过:直接提示「发放完成」并关闭,不再回到发放页
      if (issuedNow.value.length >= target.value) {
        finish(isSupplement ? '补发完成' : '发放完成')
        return
      }
      stage.value = 'page'
      toast.value.show(`${no}绑定成功`)
    } else {
      stage.value = 'page'
      err.title = result.title
      err.message = result.message
      err.show = true
    }
  }, 600)
}
function askUnbind(no) {
  unbind.no = no
  unbind.show = true
}
// 解绑只是解除绑定,不产生回收记录
function doUnbind() {
  unbindCard(props.number, unbind.no)
  issuedNow.value = issuedNow.value.filter(no => no !== unbind.no)
}
// 关闭(✕ / 点遮罩):已发张数不足时先提示
function onSheet(value) {
  if (value) return
  if (target.value > 0 && issuedNow.value.length < target.value) unfinished.value = true
  else finish()
}
// message:发完时的完成提示,由详情页在关闭后显示
function finish(message) {
  if (!saved) {
    saved = true
    addIssueRecord(props.number, issuedNow.value)
  }
  emit('close', { tab: issuedNow.value.length ? 'record' : '', toast: typeof message === 'string' ? message : '' })
}
</script>
<style scoped>
/* 滚动统一由 Popup .body 承担（同 MemberSelectionFlow / Cascader）；内层 .cs 只排布局，不再限高、不再自己滚动，避免双层滚动把抽屉高度算小、背景留缝透出背景页底栏按钮。 */
.cs { display: flex; flex-direction: column; gap: 12px; }
.cs-card { padding: 16px; box-sizing: border-box; border-radius: 12px; background: #FFFFFF; }
.cs-info { margin: 0; padding: 8px 12px; border-radius: 4px; display: flex; align-items: center; gap: 8px; color: #1D2129; background: #E8F3FF; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-title { margin: 12px 0 0; color: #1D2129; font: 600 16px/24px "PingFang SC", sans-serif; }
.cs-count { margin: 12px 0 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-bar { height: 8px; margin-top: 8px; border-radius: 4px; background: #F2F3F5; }
.cs-bar i { display: block; height: 8px; border-radius: 4px; background: #23C343; }
.cs-sub { margin: 4px 0 0; color: #86909C; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-row { min-height: 36px; display: flex; align-items: center; justify-content: space-between; color: #1D2129; font: 400 14px/22px "PingFang SC", sans-serif; }
.cs-scan { position: fixed; inset: 0; z-index: 1900; overflow-y: auto; background: #101214; }
</style>
