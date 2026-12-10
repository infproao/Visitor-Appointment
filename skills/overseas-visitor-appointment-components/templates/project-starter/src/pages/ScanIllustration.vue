<template>
  <!-- 扫码取景插图(发放 / 回收凭证页):用户提供的设计图 SQ.png(2026-12-03 归位为 assets/scan-frame.png)。 -->
  <img class="scan-ill" :src="illustration" alt="" width="80" />
</template>
<script setup>
import illustration from '../assets/scan-frame.png'
</script>
<style scoped>
.scan-ill { display: block; width: 80px; height: auto; margin: 16px auto; }
</style>
