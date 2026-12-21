<script setup lang="ts">
const { project, index } = defineProps<{ project: Project; index: number }>()
const { lang } = storeToRefs(usePortfolio())
const media = useMedia()
const slug = project.showcase.scene
// Carry the clicked artwork over the page change. Navigation never waits for the image.
const nuxt = useNuxtApp()
function expand(event: MouseEvent) {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const link = event.currentTarget as HTMLElement
  const image = link.querySelector('img')!
  if (!image.complete || !image.naturalWidth) return
  const rect = link.getBoundingClientRect()
  const ghost = new Image()
  ghost.alt = ''
  ghost.src = image.currentSrc
  const gsap = nuxt.$gsap
  gsap.set(ghost, {
    position: 'fixed',
    zIndex: 18,
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    maxWidth: 'none',
    objectFit: 'cover',
    pointerEvents: 'none',
  })
  document.body.append(ghost)
  const dispose = () => {
    ghost.remove()
  }
  gsap.to(ghost, {
    left: 0,
    top: 0,
    width: innerWidth,
    height: innerHeight,
    duration: 0.28,
    ease: 'power2.out',
  })
  const release = nuxt.hooks.hookOnce('page:transition:finish', () => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target = document.querySelector('.case-image')
        if (!target) return dispose()
        const end = target.getBoundingClientRect()
        gsap
          .timeline({ onComplete: dispose })
          .to(ghost, {
            left: end.left,
            top: end.top,
            width: end.width,
            height: end.height,
            duration: 0.45,
            ease: 'power3.inOut',
          })
          .to(ghost, { opacity: 0, duration: 0.15 }, '-=.12')
      }),
    )
  })
  window.setTimeout(() => {
    release()
    dispose()
  }, 2600)
}
</script>
<template>
  <NuxtLink :to="'/work/' + slug" class="cover" data-action="↗" @click="expand">
    <picture
      ><source media="(max-width: 600px)" :srcset="media('art/' + slug + '-sm.webp')" />
      <img
        :src="media('art/' + slug + '.webp')"
        alt=""
        width="1760"
        height="1214"
        :loading="index ? 'lazy' : 'eager'"
      />
    </picture>
    <div class="cover-name" :class="slug">
      <i>{{ project.name[0] }}</i
      >{{ project.name.slice(1) }}
    </div>
    <div class="cover-meta meta">
      <span>0{{ index + 1 }} &nbsp; / &nbsp; {{ project.showcase.category[lang] }}</span
      ><span>{{ project.showcase.role[lang] }} <span class="arrow ne" aria-hidden="true"></span></span>
    </div>
  </NuxtLink>
</template>
