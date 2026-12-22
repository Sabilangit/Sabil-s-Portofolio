<script setup lang="ts">
import { ArrowUpRight, Copy } from '@lucide/vue'
const ui = usePortfolio()
const { tr } = ui
const whatsapp = computed(() => {
  const greeting = tr(
    'Halo Sabil! Gue lihat portfolio lo dan mau ngobrol.',
    'Hi Sabil! I saw your portfolio and would love to chat.',
  )
  return contact.whatsapp + '?text=' + encodeURIComponent(greeting)
})
const time = ref('')
const email = useTemplateRef('email')
const message = ref('')
let timer: ReturnType<typeof setInterval>
const stamp = useTemplateRef('stamp')
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Makassar',
  hour: '2-digit',
  minute: '2-digit',
})
onMounted(() => {
  const update = () => {
    time.value = clock.format(Date.now())
  }
  update()
  timer = setInterval(update, 15000)
})
onBeforeUnmount(() => clearInterval(timer))
async function copy() {
  try {
    await navigator.clipboard.writeText(contact.email)
    message.value = tr('Email disalin', 'Email copied')
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email.value!)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    message.value = tr('Pilih Salin atau Ctrl/Cmd+C', 'Choose Copy or Ctrl/Cmd+C')
  }
}
useMotion((gsap) => {
  gsap.fromTo(
    stamp.value,
    { rotate: -90, scale: 0.55 },
    {
      rotate: 0,
      scale: 1,
      scrollTrigger: { trigger: stamp.value, start: 'top bottom', end: 'center center', scrub: true },
    },
  )
})
</script>
<template>
  <footer id="contact">
    <div class="spread meta">
      <span>Banjarbaru &nbsp; / &nbsp; {{ time }} WITA</span
      ><NuxtLink to="#top">{{ tr('Ke atas', 'Back to top') }} ↑</NuxtLink>
    </div>
    <div class="connection">
      <svg ref="stamp" aria-hidden="true" viewBox="-165 -165 330 330">
        <rect
          width="7"
          v-for="(v, i) in waves[ui.bill]"
          :key="i"
          x="-3.5"
          y="89"
          :height="11 + v * 63"
          :transform="'rotate(' + i * 6 + ')'"
          :fill="'#' + spokeColor(i, ui.card, ui.person)"
        />
      </svg>
      <a class="invitation" :href="'mailto:' + contact.email" data-action="↗">{{
        tr('Ayo ngobrol', 'Let’s talk')
      }}</a>
    </div>
    <div class="spread reach">
      <div>
        <a ref="email" :href="'mailto:' + contact.email">{{ contact.email }}</a>
        <button @click="copy" :aria-label="tr('Salin email', 'Copy email')"><Copy :size="17" /></button>
        <span role="status">{{ message }}</span>
      </div>
      <div class="contact-links">
        <a :href="whatsapp">WhatsApp <ArrowUpRight /></a>
        <a :href="contact.instagram">Instagram <ArrowUpRight /></a>
        <a :href="contact.github">GitHub <ArrowUpRight /></a>
        <a :href="contact.linkedin">LinkedIn <ArrowUpRight /></a>
      </div>
    </div>
  </footer>
</template>
