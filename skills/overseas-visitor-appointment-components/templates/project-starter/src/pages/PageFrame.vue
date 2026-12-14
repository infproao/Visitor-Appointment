<template>
  <main class="page-frame" :class="`page-frame--${variant}`">
    <header class="page-header" :class="{ 'page-header--back': back }">
      <button v-if="back" class="page-header__back" type="button" :aria-label="t('common.back')" @click="props.embedded ? emit('back') : router.back()"><IconBox name="arrow-left" :size="20" color="#1D2129" /></button>
      <h1>{{ title }}</h1>
      <LocaleSwitcher :outlined="variant === 'detail' || variant === 'form'" />
    </header>
    <section class="page-content"><slot /></section>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import LocaleSwitcher from './LocaleSwitcher.vue'
import IconBox from '../components/figma/IconBox.vue'

const props = defineProps({ title: { type: String, required: true }, back: Boolean, embedded: Boolean, variant: { type: String, default: 'default' } })
const emit = defineEmits(['back'])
const { t } = useI18n()
const router = useRouter()
</script>

<style scoped>
.page-frame { width: 100%; max-width: 375px; min-height: 812px; margin: 0 auto; overflow: hidden; color: #1D2129; background: #F2F3F5; }
.page-header { position: relative; min-height: 64px; padding: 20px 16px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: #FFFFFF; }
.page-header h1 { margin: 0; color: #1D2129; font: 600 18px/24px "PingFang SC", sans-serif; }
.page-header__back { position: absolute; left: 16px; display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; color: #1D2129; background: transparent; }
.page-frame--detail { background-color: #F2F3F5; background-image: url('../assets/bg-image-2.svg'); background-position: center top; background-size: 375px 486px; background-repeat: no-repeat; }
.page-frame--form { background-color: #F2F3F5; background-image: url('../assets/bg-image-2.svg'); background-position: center top; background-size: 375px 486px; background-repeat: no-repeat; }
.page-frame--form .page-header { position: relative; z-index: 2; background: transparent; }
.page-frame--form .page-content { padding: 0 16px 16px; }
.page-frame--detail .page-header { position: relative; z-index: 2; justify-content: flex-start; background: transparent; }
.page-frame--detail .page-header h1 { font-size: 24px; line-height: 32px; }
.page-frame--detail .page-content { padding: 0 16px 16px; }
/* 详情 / 表单页的标题靠左，返回 IconBox（arrow-left / IconLeft）占 left 16..40，标题要让出 48 才不会被压住（用户 2026-11-15「支持返回」） */
.page-frame--detail .page-header--back,
.page-frame--form .page-header--back { padding-left: 48px; }
</style>
