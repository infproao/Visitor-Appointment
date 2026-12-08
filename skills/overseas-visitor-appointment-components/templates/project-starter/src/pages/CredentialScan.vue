<template>
  <!-- 凭证扫码(模拟):正式环境是信鸿内置扫码,一次只能扫一张,界面不可自定义。
       这里用 ScanFrame 模拟取景,底部「模拟扫码(演示用)」列出各分支场景(正常 / 异常)。 -->
  <section class="cred-scan">
    <ScanFrame :loading="loading" loading-text="正在识别..." :hint="hint" @close="emit('close')">
      <template #footer>
        <Button label="模拟扫码(演示用)" tone="teal" form="solid" @click="showMock = true" />
      </template>
    </ScanFrame>
    <Popup v-model:show="showMock" title="模拟扫码(演示用)">
      <SelectList :options="options" padded @select="onPick" />
    </Popup>
  </section>
</template>
<script setup>
import { ref } from 'vue'
import Button from '../components/figma/Button.vue'
import Popup from '../components/figma/Popup.vue'
import ScanFrame from '../components/figma/ScanFrame.vue'
import SelectList from '../components/figma/SelectList.vue'
defineProps({
  options: { type: Array, default: () => [] },
  hint: { type: String, default: '将二维码放入框内,自动扫描' },
  loading: Boolean
})
const emit = defineEmits(['close', 'pick'])
const showMock = ref(false)
function onPick(option) {
  showMock.value = false
  emit('pick', option.value)
}
</script>
<style scoped>
.cred-scan { width: 375px; margin: 0 auto; }
/* 铺满视口高度,底部「模拟扫码(演示用)」按钮始终可见 */
.cred-scan :deep(.figma-scan-frame) { height: 100vh; height: 100dvh; min-height: 0; }
@media (max-width: 375px) { .cred-scan { width: 100%; } }
</style>
