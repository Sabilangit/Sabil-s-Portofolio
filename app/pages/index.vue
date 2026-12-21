<script setup lang="ts">
const { tr } = usePortfolio()
const home = useTemplateRef('home')
const media = useMedia()
useHead({ link: [{ rel: 'preload', as: 'image', href: media('art/button.webp') }] })
useMotion((gsap) => {
  for (const cover of home.value!.querySelectorAll<HTMLElement>('.cover')) {
    const trigger = cover.parentElement
    gsap.fromTo(
      cover,
      { scale: 0.77, rotateX: -16, rotateZ: 3.6 },
      {
        scale: 1,
        rotateX: 0,
        rotateZ: 0,
        ease: 'none',
        scrollTrigger: { trigger, start: 'top bottom', end: 'top 9%', scrub: true },
      },
    )
    gsap.fromTo(
      cover.querySelector('img'),
      { yPercent: -6, scale: 1.18 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
    gsap.from(cover.querySelector('.cover-name'), {
      clipPath: 'inset(0 0 100% 0)',
      y: 48,
      scrollTrigger: { trigger, start: 'top 70%', end: 'top 24%', scrub: true },
    })
  }
})
</script>
<template>
  <main ref="home" id="content">
    <span id="hero" class="anchor"></span>
    <Opening />
    <span v-for="old in ['projects', 'works', 'work']" :key="old" :id="old" class="anchor"></span>
    <article
      v-for="(project, index) in projects"
      :id="project.showcase.scene"
      :key="project.index"
      class="feature"
    >
      <span :id="'project-' + project.index" class="anchor"></span>
      <div class="plate"><Cover :project :index /></div>
      <Demo :project />
    </article>
    <div class="about-tease" id="about">
      <span id="philosophy" class="anchor"></span>
      <div class="spread meta">
        (02)<span>{{ tr('Tentang', 'About') }}</span
        >✦
      </div>
      <NuxtLink to="/about" data-action="↗"
        >{{ tr('Halo, saya Sabil.', 'Hey, I’m Sabil.') }} <span class="arrow ne" aria-hidden="true"></span
      ></NuxtLink>
      <NuxtLink to="/about#toolkit" class="link" id="toolkit"
        >Toolkit <span class="arrow ne" aria-hidden="true"></span
      ></NuxtLink>
    </div>
    <Reel />
    <Closing />
  </main>
</template>
