<script setup lang="ts">
import geistFont from '~/assets/geist.woff2?url'
import tightFont from '~/assets/inter-tight.woff2?url'
const ui = usePortfolio()
const route = useRoute()
const site = useRuntimeConfig().public.siteUrl
const canonical = computed(() => site + route.path)
useHead({
  htmlAttrs: { lang: () => ui.lang, 'data-theme': () => ui.theme },
  link: [
    { rel: 'canonical', href: canonical },
    { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: 'anonymous', href: geistFont },
    { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: 'anonymous', href: tightFont },
  ],
  titleTemplate: (title) => (title ? title + ' — Sabil Ahmad' : 'Sabil Ahmad — Web & Android Developer'),
})
useSeoMeta({
  description: () =>
    ui.tr(
      'Sabil Ahmad, pengembang web dan Android dari Banjarbaru. Coba MUSA, KOMPAK, dan KontribusiQ.',
      'Sabil Ahmad, web and Android developer in Banjarbaru. Try MUSA, KOMPAK and KontribusiQ.',
    ),
  ogImage: site + '/og-image.jpg',
  ogUrl: canonical,
  twitterCard: 'summary_large_image',
})
const pointer = useTemplateRef('pointer')
const pointerAction = ref('')
function point(event: PointerEvent) {
  const el = pointer.value!
  const action = (event.target as Element).closest<HTMLElement>('[data-action]')?.dataset.action
  el.hidden = !action || event.pointerType !== 'mouse'
  if (!el.hidden) {
    pointerAction.value = action!
    el.style.translate = event.clientX + 'px ' + event.clientY + 'px'
  }
}
function sound(e: MouseEvent) {
  if ((e.target as Element).closest('a,button')) uiAudio.play('click')
}
onMounted(() => {
  ui.init()
  // Restore deep links after saved language and local fonts change text wrapping.
  const hash = location.hash
  if (hash)
    nextTick(async () => {
      const target = document.getElementById(hash.slice(1))
      if (!target) return
      await document.fonts.ready
      requestAnimationFrame(() => {
        if (
          location.hash === hash &&
          (scrollY === 0 || Math.abs(target.getBoundingClientRect().top) < 150)
        ) {
          target.scrollIntoView({ behavior: 'instant' })
        }
      })
    })
  document.addEventListener('pointermove', point)
  document.addEventListener('click', sound)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointermove', point)
  document.removeEventListener('click', sound)
})
watch(
  () => route.fullPath,
  () => {
    if (pointer.value) pointer.value.hidden = true
  },
)
</script>
<template>
  <a class="skip" href="#content">{{ ui.tr('Ke konten', 'Skip to content') }}</a>
  <SiteHeader />
  <NuxtPage />
  <div ref="pointer" hidden class="follow" aria-hidden="true">
    <span v-if="pointerAction === '↘'" class="arrow se"></span>
    <template v-else>{{ pointerAction }}</template>
  </div>
</template>
