<template>
  <!-- 提示条(Notice)：预约记录页「最早可查询 2 周前」、同行人授权进度（未授权红字 / 已全部授权绿色）共用。
       圆角统一 12px（2026-12-03 用户裁决）；颜色取自现有提示条与进度条：info #E8F3FF、warning #F7F8FA + #F53F3F、success #E8FFEA + #00B42A。
       文案可换行，不做省略；右侧信息用 #extra 插槽。 -->
  <div class="notice" :class="`notice--${type}`" role="status">
    <IconBox v-if="type === 'info'" class="notice__icon" name="info" :size="16" color="#4E5969" />
    <span class="notice__text"><slot>{{ text }}</slot></span>
    <span v-if="$slots.extra" class="notice__extra"><slot name="extra" /></span>
  </div>
</template>

<script setup>
import IconBox from './IconBox.vue'

defineProps({
  // info：蓝色提示（带 info 图标）；warning：红字未完成；success：绿色完成
  type: { type: String, default: 'info' },
  text: { type: String, default: '' }
})
</script>

<style scoped>
.notice { min-height: 40px; box-sizing: border-box; padding: 9px 16px; display: flex; align-items: center; gap: 8px; border-radius: 12px; font: 400 14px/22px "PingFang SC", sans-serif; }
.notice__icon { flex: 0 0 auto; }
.notice__text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; word-break: break-word; white-space: normal; }
.notice__extra { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 8px; }
.notice--info { color: #1D2129; background: #E8F3FF; }
.notice--warning { color: #F53F3F; background: #F7F8FA; }
.notice--success { color: #00B42A; background: #E8FFEA; }
</style>
