<template>
  <!-- 「更多」轻按钮（S-02，用户 2026-12-02 裁决）：无边框纯入口，三点图标在上、「更多」文字在下，
       图标与文字统一 #4E5969；图标走 IconBox 的 more（IconMore），不自绘三点。
       用于详情页 / 卡片头部的次要入口（如人员、车辆「更多」弹层）；主操作仍用 Button。 -->
  <button type="button" class="more-button" :aria-label="label" @click="emit('more')">
    <IconBox name="more" class="more-button__icon" :size="iconSize" color="currentColor" />
    <span class="more-button__label">{{ label }}</span>
  </button>
</template>

<script setup>
import IconBox from './IconBox.vue'

const props = defineProps({
  label: { type: String, default: '更多' },
  iconSize: { type: [Number, String], default: 20 }
})
const emit = defineEmits(['more'])
</script>

<style scoped>
.more-button { width: 44px; height: 44px; padding: 0; border: 0; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #4E5969; background: transparent; font: 400 12px/16px "PingFang SC", sans-serif; cursor: pointer; }
.more-button__icon { flex: 0 0 auto; }
.more-button__label { min-width: 0; }
</style>
