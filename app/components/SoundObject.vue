<script setup lang="ts">
const props = defineProps<{ inside?: boolean }>()
const host = useTemplateRef('host')
const media = useMedia()
useMotion(() => {
  const node = host.value!
  let dead = false
  let cleanup: (() => void) | undefined
  const timer = setTimeout(async () => {
    if (!window.WebGL2RenderingContext) return
    try {
      const { mountObject } = await import('../graphics/object')
      if (!dead) cleanup = mountObject(node, media('art/button.glb'), props.inside)
    } catch {
      /* The rendered poster remains usable. */
    }
  }, 350)
  return () => {
    dead = true
    clearTimeout(timer)
    cleanup?.()
  }
})
</script>

<template>
  <div ref="host" class="machine" aria-hidden="true">
    <img :src="media('art/button.webp')" fetchpriority="high" alt="" width="1250" height="1250" />
  </div>
</template>
