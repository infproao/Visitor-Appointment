<template>
  <!-- 图标统一出口（用户 2026-12-14 裁决：ISS-020 接图标包）：
       图标来源 = `@arco-iconbox/vue-pangea-mobile@1.0.25` 的具名导出组件，不再手写 Figma 导出的 SVG path；
       对外接口保持不变：name / size / color 三个 prop，现有调用无需修改。
       - size 同时映射 width / height 与 font-size（包内图标默认 1em，显式像素保证与设计稿尺寸一致）
       - color 映射 fill，默认 currentColor，可跟随按钮 / 文字颜色
       例外：scan-qr-code（及兼容别名 scan）按用户裁决「不替换」，保留 Figma 节点原始形状，
             由内部组件 IconScanQrCode.vue 承载；图标包 IconQrcode 造型不同，不在此处使用。 -->
  <IconScanQrCode v-if="isLegacy" class="icon-box" :size="size" :color="color" />
  <component
    :is="resolved"
    v-else
    class="icon-box"
    prefix="pangea"
    :width="px"
    :height="px"
    :fill="color"
    :style="{ fontSize: px, lineHeight: px }"
    aria-hidden="true"
  />
</template>

<script setup>
import { computed } from 'vue'
import {
  IconInfoCircle,
  IconLocation,
  IconPlus,
  IconDown,
  IconUp,
  IconLeft,
  IconClose,
  IconCheck,
  IconUser,
  IconCar,
  IconMore,
  IconScan
} from '@arco-iconbox/vue-pangea-mobile'
import IconScanQrCode from './IconScanQrCode.vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 16 },
  color: { type: String, default: 'currentColor' }
})

// name → 图标包组件。scan-qr-code / scan 走本地保留形状（见模板注释与 IconScanQrCode.vue）。
const ICONS = {
  info: IconInfoCircle,
  location: IconLocation,
  plus: IconPlus,
  down: IconDown,
  up: IconUp,
  'arrow-left': IconLeft, // chevron 形（无箭杆），与设计稿返回键一致；包内 IconArrowLeft 是带箭杆的完整箭头，不用
  close: IconClose,
  check: IconCheck,
  user: IconUser,
  car: IconCar,
  more: IconMore,
  'scan-frame': IconScan
}
// scan 是 scan-qr-code 的兼容别名，两者必须是同一个形状，不得映射成两个不同图标。
const LEGACY = new Set(['scan-qr-code', 'scan'])

const isLegacy = computed(() => LEGACY.has(props.name))
const px = computed(() => `${Number(props.size) || 16}px`)

const resolved = computed(() => {
  const icon = ICONS[props.name]
  if (icon) return icon
  if (import.meta.env.DEV) console.warn(`[IconBox] 未映射的图标 name：「${props.name}」，已回退 IconInfoCircle；请在 IconBox 的 ICONS 表补映射`)
  return IconInfoCircle
})
</script>

<style scoped>
.icon-box { display: block; flex: 0 0 auto; }
</style>
