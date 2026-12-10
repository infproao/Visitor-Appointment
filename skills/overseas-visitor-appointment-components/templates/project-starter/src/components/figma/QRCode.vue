<template>
  <!-- 二维码（假码、仅展示用）。S-07：支持自定义 src 与非方形宽高；
       兼容旧的方形 `size` 写法：未传 width/height 时按 size 出方形。 -->
  <figure class="qr" :style="{ width: boxWidth + 'px' }">
    <img :src="qrSrc" :style="{ width: boxWidth + 'px', height: boxHeight + 'px' }" alt="二维码占位（展示用）" />
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>

<script setup>
import { computed } from 'vue'
import defaultQr from '../../assets/qr-code.png'

const props = defineProps({
  caption: String,
  // 方形便捷写法：未单独传 width/height 时使用
  size: { type: [Number, String], default: 200 },
  // 自定义二维码图片（默认用户素材 SCQ.png → assets/qr-code.png）
  src: { type: String, default: '' },
  // 非方形宽 / 高（设计稿 200×176）；缺省回退 size
  width: { type: [Number, String], default: '' },
  height: { type: [Number, String], default: '' }
})

const boxWidth = computed(() => Number(props.width) || Number(props.size) || 200)
const boxHeight = computed(() => Number(props.height) || Number(props.size) || 200)
const qrSrc = computed(() => props.src || defaultQr)
</script>

<style scoped>
.qr { margin: 0 auto; text-align: center; }
.qr img { display: block; margin: 0 auto; object-fit: contain; }
.qr figcaption { margin-top: 12px; color: #4E5969; font: 400 14px/22px "PingFang SC", sans-serif; }
</style>
