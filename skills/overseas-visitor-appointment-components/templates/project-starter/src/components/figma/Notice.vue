<template>
  <!-- 提示条（Notice）：预约记录页「最早可查询 2 周前」、同行人授权进度（未授权红字 / 已全部授权绿色）、
       分享弹层顶部橙色提示共用。圆角统一 12px（2026-12-03 用户裁决，S-05/C-10）。
       颜色体系：info #E8F3FF；warning #F7F8FA 底 + #F53F3F 红字；success #E8FFEA + #00B42A；orange #FFF7E8 底 + #FF7D00 文字/图标。
       文案可换行，不做省略；右侧附加信息用 #extra 插槽。 -->
  <div class="notice" :class="`notice--${type}`" role="status">
    <IconBox v-if="showIcon" class="notice__icon" name="info" :size="16" :color="iconColor" />
    <span class="notice__text"><slot>{{ text }}</slot></span>
    <span v-if="$slots.extra" class="notice__extra"><slot name="extra" /></span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import IconBox from './IconBox.vue'

const props = defineProps({
  // info：蓝色提示（带 info 图标）；warning：红字未完成；success：绿色完成；orange：橙色分享/提醒
  type: { type: String, default: 'info' },
  text: { type: String, default: '' }
})

// 各型图标颜色：info 跟随正文 #4E5969；warning/success/orange 图标与文字同色。
const iconColor = computed(() => {
  if (props.type === 'orange') return '#FF7D00'
  if (props.type === 'warning') return '#F53F3F'
  if (props.type === 'success') return '#00B42A'
  return '#4E5969'
})
const showIcon = computed(() => props.type !== 'warning' && props.type !== 'success')
</script>

<style scoped>
.notice { min-height: 40px; box-sizing: border-box; padding: 9px 16px; display: flex; align-items: center; gap: 8px; border-radius: 12px; font: 400 14px/22px "PingFang SC", sans-serif; }
.notice__icon { flex: 0 0 auto; }
.notice__text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; word-break: break-word; white-space: normal; }
.notice__extra { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 8px; }
.notice--info { color: #1D2129; background: #E8F3FF; }
.notice--warning { color: #F53F3F; background: #F7F8FA; }
.notice--success { color: #00B42A; background: #E8FFEA; }
.notice--orange { color: #FF7D00; background: #FFF7E8; }
</style>
