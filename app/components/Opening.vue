<script setup lang="ts">
const media = useMedia()
const ui = usePortfolio()
const { tr } = ui
const hero = useTemplateRef('hero')
const sample = waves[0]!
// Unroll a circular band at constant spacing, even when scrolling backwards.
function pose(i: number, bend: number) {
  const half = Math.max(0.001, bend * Math.PI)
  const radius = 465 / half
  const angle = (((i + 0.5) / sample.length) * 2 - 1) * half
  const x = radius * Math.sin(angle)
  const y = radius * ((1 + Math.cos(half)) / 2 - Math.cos(angle))
  return `translate(${x.toFixed(3)},${y.toFixed(3)}) rotate(${((angle * 180) / Math.PI).toFixed(3)})`
}
useMotion((gsap) => {
  const el = hero.value!
  const title = el.querySelector('.nameplate')!
  const body = el.querySelector('.dial')!
  const ring = el.querySelector('.strikes')!
  const arc = { bend: 1 }
  const bars = Array.from(ring.children)
  gsap.from(title.querySelectorAll('path'), {
    y: 13,
    opacity: 0,
    duration: 0.72,
    stagger: 0.045,
    ease: 'power3.out',
  })
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
    defaults: { ease: 'none' },
  })
  tl.to(el.querySelectorAll('.intro-caption,.hero-foot'), { opacity: 0, duration: 0.23 }, 0)
    .to(title, { yPercent: -120, scale: 1.22, opacity: 0, duration: 0.44 }, 0)
    .to(body, { scale: 0.56, yPercent: -54, duration: 0.61 }, 0)
    .to(el.querySelector('.duo-poster'), { scale: 1.22, opacity: 0, duration: 0.34 }, 0.1)
    .to(el.querySelector('.hero-art'), { opacity: 0, duration: 0.34 }, 0.29)
    .fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.22 }, 0.27)
    .to(el.querySelector('.hero-frame'), { backgroundColor: '#f7f7f5', duration: 0.42 }, 0.51)
    .to(
      arc,
      {
        bend: 0,
        duration: 0.52,
        ease: 'power1.inOut',
        onUpdate: () => bars.forEach((bar, i) => bar.setAttribute('transform', pose(i, arc.bend))),
      },
      0.36,
    )
    .fromTo(
      el.querySelector('.first-work'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.19 },
      0.81,
    )
})
</script>
<template>
  <section ref="hero" class="opening" id="top">
    <div class="hero-frame">
      <div class="hero-art">
        <picture class="duo-poster" aria-hidden="true">
          <source media="(max-aspect-ratio: 4/5)" :srcset="media('art/duo-sm.webp')" />
          <img :src="media('art/duo.webp')" alt="" width="1536" height="960" />
        </picture>
        <NuxtLink to="#musa" class="dial" :aria-label="tr('Lihat karya', 'Explore work')" data-action="↘">
          <SoundObject />
        </NuxtLink>
      </div>
      <h1 class="nameplate"><span class="sr">Sabil Ahmad</span><Lettering /></h1>
      <div class="intro-caption meta">
        Sabil Ahmad &nbsp; / &nbsp; Software Developer
        <span>Web &amp; Android &nbsp; • &nbsp; Banjarbaru, Indonesia</span>
      </div>
      <div class="hero-foot meta">
        <NuxtLink to="#musa">01 &nbsp; / &nbsp; 03 &nbsp;&nbsp; MUSA</NuxtLink>
        <NuxtLink to="#musa"
          >{{ tr('Lihat karya', 'Explore work') }} &nbsp; <span class="arrow se" aria-hidden="true"></span
        ></NuxtLink>
      </div>
      <svg class="strikes" viewBox="-500 -260 1000 520" aria-hidden="true">
        <rect
          v-for="(value, i) in sample"
          :key="i"
          x="-4"
          :y="-6 - value * 75"
          width="8"
          :height="12 + value * 150"
          :transform="pose(i, 1)"
        />
      </svg>
      <div class="first-work meta">
        <span>(01)</span>{{ tr('Karya pilihan', 'Featured work') }}<span>✦</span>
      </div>
    </div>
  </section>
</template>
