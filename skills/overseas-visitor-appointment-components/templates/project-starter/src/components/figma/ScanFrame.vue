<template>
  <!-- 扫码取景页(模拟)。
       正式环境的扫码界面是信鸿内置能力,不可自定义(PRD 5:手电筒等内置行为无法控制)。
       本组件只用于原型里「看起来像扫码」:样式参考用户 2026-11-30 提供的截图——
       全屏相机底、左上白色圆形关闭按钮、居中白色四角取景框、取景框下方提示语。
       截图里的手电筒 / 相册 / 快门 / AI 识别标签 PRD 明确没有,不做;底部只留 footer 插槽(演示用「模拟扫码」入口)。
       新增组件缺口 ScanFrame 已由用户裁决按截图样式新增(分支 D)。 -->
  <section class="figma-scan-frame" aria-label="扫码">
    <div class="figma-scan-frame__camera" aria-hidden="true"></div>
    <header class="figma-scan-frame__top">
      <button class="figma-scan-frame__close" type="button" :aria-label="closeLabel" @click="emit('close')">
        <IconBox name="close" :size="20" color="#1D2129" />
      </button>
      <div class="figma-scan-frame__right"><slot name="top-right" /></div>
    </header>
    <div class="figma-scan-frame__stage">
      <div class="figma-scan-frame__window">
        <i class="figma-scan-frame__corner figma-scan-frame__corner--tl"></i>
        <i class="figma-scan-frame__corner figma-scan-frame__corner--tr"></i>
        <i class="figma-scan-frame__corner figma-scan-frame__corner--bl"></i>
        <i class="figma-scan-frame__corner figma-scan-frame__corner--br"></i>
        <span v-if="!loading" class="figma-scan-frame__line" aria-hidden="true"></span>
      </div>
      <p class="figma-scan-frame__hint">{{ hint }}</p>
    </div>
    <footer class="figma-scan-frame__bar"><slot name="footer" /></footer>
    <div v-if="loading" class="figma-scan-frame__loading" role="status">
      <span class="figma-scan-frame__spinner" aria-hidden="true"></span>
      <p>{{ loadingText }}</p>
    </div>
  </section>
</template>

<script setup>
import IconBox from './IconBox.vue'
defineProps({
  hint: { type: String, default: '将二维码放入框内,自动扫描' },
  loading: Boolean,
  loadingText: { type: String, default: '正在查询...' },
  closeLabel: { type: String, default: '关闭' }
})
const emit = defineEmits(['close'])
</script>

<style scoped>
/* 高度随视口（100dvh），不写死 812px：矮屏上底部「模拟扫码」按钮不能被裁出屏外（S-13）。 */
.figma-scan-frame { position: relative; width: 375px; min-height: 100dvh; margin: 0 auto; overflow: hidden; display: flex; flex-direction: column; color: #FFFFFF; background: #101214; }
/* 相机画面占位:深色渐变 + 暗角,模拟取景器背景(不依赖真实摄像头) */
.figma-scan-frame__camera { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, #3A3F46 0%, #23272C 55%, #101214 100%); }
.figma-scan-frame__top { position: relative; z-index: 2; padding: 20px; display: flex; align-items: center; justify-content: space-between; }
.figma-scan-frame__close { width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #FFFFFF; cursor: pointer; }
.figma-scan-frame__right { display: flex; align-items: center; }
.figma-scan-frame__stage { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding-bottom: 48px; }
/* 取景框:框外压暗,框内保持画面;四角白色 L 形 */
.figma-scan-frame__window { position: relative; width: 260px; height: 260px; border-radius: 12px; box-shadow: 0 0 0 800px rgba(0, 0, 0, .38); }
.figma-scan-frame__corner { position: absolute; width: 40px; height: 40px; border: 0 solid #FFFFFF; }
.figma-scan-frame__corner--tl { top: 0; left: 0; border-top-width: 4px; border-left-width: 4px; border-top-left-radius: 12px; }
.figma-scan-frame__corner--tr { top: 0; right: 0; border-top-width: 4px; border-right-width: 4px; border-top-right-radius: 12px; }
.figma-scan-frame__corner--bl { bottom: 0; left: 0; border-bottom-width: 4px; border-left-width: 4px; border-bottom-left-radius: 12px; }
.figma-scan-frame__corner--br { bottom: 0; right: 0; border-bottom-width: 4px; border-right-width: 4px; border-bottom-right-radius: 12px; }
.figma-scan-frame__line { position: absolute; left: 12px; right: 12px; top: 12px; height: 2px; border-radius: 2px; background: #22BBB3; animation: figma-scan-move 2.4s ease-in-out infinite; }
@keyframes figma-scan-move { 0% { transform: translateY(0); } 50% { transform: translateY(232px); } 100% { transform: translateY(0); } }
.figma-scan-frame__hint { margin: 16px 24px 0; color: rgba(255, 255, 255, .8); text-align: center; font: 400 14px/22px "PingFang SC", sans-serif; overflow-wrap: anywhere; word-break: break-word; }
.figma-scan-frame__bar { position: relative; z-index: 2; min-height: 96px; padding: 16px 20px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: #000000; }
.figma-scan-frame__loading { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0, 0, 0, .55); }
.figma-scan-frame__loading p { margin: 12px 0 0; font: 400 16px/24px "PingFang SC", sans-serif; }
.figma-scan-frame__spinner { width: 32px; height: 32px; border: 3px solid rgba(255, 255, 255, .3); border-top-color: #FFFFFF; border-radius: 50%; animation: figma-scan-spin .8s linear infinite; }
@keyframes figma-scan-spin { to { transform: rotate(360deg); } }
@media (max-width: 375px) { .figma-scan-frame { width: 100%; } }
</style>
