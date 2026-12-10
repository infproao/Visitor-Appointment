<template>
  <!-- 轻提示(Toast):白底卡片 + 绿色对勾,约 2 秒自动消失,不可点击。样式参考用户 2026-12-01 提供的图。 -->
  <Transition name="top-toast">
    <div v-if="visible" class="top-toast" role="status">
      <i class="top-toast__icon" aria-hidden="true"></i>
      <span>{{ message }}</span>
    </div>
  </Transition>
</template>
<script setup>
import { onBeforeUnmount, ref } from 'vue'
const visible = ref(false)
const message = ref('')
let timer
function show(text) {
  message.value = text
  visible.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { visible.value = false }, 2000)
}
onBeforeUnmount(() => clearTimeout(timer))
defineExpose({ show })
</script>
<style scoped>
.top-toast { position: fixed; top: 150px; left: 50%; z-index: 4000; max-width: 300px; padding: 8px 16px; box-sizing: border-box; border-radius: 8px; display: flex; align-items: center; gap: 8px; transform: translateX(-50%); color: #1D2129; background: #FFFFFF; box-shadow: 0 4px 16px rgba(0, 0, 0, .12); font: 400 14px/22px "PingFang SC", sans-serif; pointer-events: none; }
.top-toast__icon { position: relative; width: 20px; height: 20px; flex: 0 0 20px; border-radius: 50%; background: #23C343; }
.top-toast__icon::after { content: ''; position: absolute; left: 7px; top: 4px; width: 4px; height: 9px; border: solid #FFFFFF; border-width: 0 2px 2px 0; transform: rotate(45deg); }
.top-toast-enter-active, .top-toast-leave-active { transition: opacity .2s ease; }
.top-toast-enter-from, .top-toast-leave-to { opacity: 0; }
</style>
