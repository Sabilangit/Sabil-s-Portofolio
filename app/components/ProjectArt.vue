<script setup lang="ts">
const {
  scene,
  eager = false,
  alt = '',
  detail = false,
} = defineProps<{
  scene: Scene
  eager?: boolean
  alt?: string
  detail?: boolean
}>()
const media = useMedia()
const art = useTemplateRef('art')
const portraitQuery = '(max-aspect-ratio: 9/10)'

// A small transparent plate covers the ink, dots or pencil marks. Both images
// share a camera and crop. The base render alone is the complete still.
useMotion((gsap) => {
  const frame = art.value!
  const trigger = frame.closest('.plate, .gallery article, .case-image')
  if (!trigger) return
  if (!detail) {
    const portrait = window.matchMedia(portraitQuery)
    const sweep = () => {
      if (scene === 'kontribusiq') return ['inset(9% 0% 0% 0%)', 'inset(92% 0% 0% 0%)'] as const
      if (scene === 'musa' && portrait.matches)
        return ['inset(40% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'] as const
      return ['inset(0% 0% 0% 46%)', 'inset(0% 0% 0% 100%)'] as const
    }
    const layer = frame.querySelector('.ink')!
    gsap.set(layer, { visibility: 'visible' })
    gsap.fromTo(
      layer,
      { clipPath: () => sweep()[0] },
      {
        clipPath: () => sweep()[1],
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: scene === 'musa' ? 'top 67%' : 'top 45%',
          end: 'top 7%',
          invalidateOnRefresh: true,
          scrub: true,
        },
      },
    )
  }

  gsap.fromTo(
    frame,
    { scale: 1.07, yPercent: -3 },
    {
      scale: 1.07,
      yPercent: 3,
      ease: 'none',
      scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
})
</script>

<template>
  <div class="project-art" ref="art" :data-scene="scene">
    <picture v-for="layer in detail ? [''] : ['', '-ink']" :key="layer">
      <source :media="portraitQuery" :srcset="media('art/' + scene + '-sm' + layer + '.webp')" />
      <img
        :class="{ ink: layer }"
        :src="media('art/' + scene + layer + '.webp')"
        :alt="layer ? '' : alt"
        :loading="eager ? 'eager' : 'lazy'"
        width="2160"
        height="1215"
      />
    </picture>
  </div>
</template>
