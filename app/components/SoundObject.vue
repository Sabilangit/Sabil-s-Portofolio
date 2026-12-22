<script setup lang="ts">
const props = defineProps<{ inside?: boolean }>()
const host = useTemplateRef('host')
const media = useMedia()
useMotion(() => {
  const node = host.value!
  let dead = false
  let cleanup: (() => void) | undefined
  let idleId: number | undefined
  let timerId: ReturnType<typeof setTimeout> | undefined
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

  const start = async () => {
    if (dead || saveData || !window.WebGL2RenderingContext) return
    try {
      const { mountObject } = await import('../graphics/object')
      if (!dead) cleanup = mountObject(node, media('art/'), props.inside)
    } catch {
      /* The rendered poster remains usable. */
    }
  }

  const schedule = () => {
    if (dead || saveData) return
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(start, { timeout: 2500 })
    } else {
      timerId = setTimeout(start, 600)
    }
  }

  if (document.readyState === 'complete') {
    schedule()
  } else {
    window.addEventListener('load', schedule, { once: true })
  }

  return () => {
    dead = true
    window.removeEventListener('load', schedule)
    if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
    if (timerId !== undefined) clearTimeout(timerId)
    cleanup?.()
  }
})
</script>

<template>
  <div ref="host" class="machine" aria-hidden="true">
    <img :src="media('art/button.webp')" fetchpriority="high" alt="" width="1250" height="1250" />
  </div>
</template>
