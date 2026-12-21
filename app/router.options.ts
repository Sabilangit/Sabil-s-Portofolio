import type { RouterConfig } from '@nuxt/schema'
export default {
  scrollBehavior(to, from, saved) {
    const locate = () => {
      if (saved) {
        const slug = from.params.slug
        if (typeof slug === 'string') {
          const article = document.getElementById(slug)
          const link = Array.from(article?.querySelectorAll('a') ?? []).find((a) => {
            const top = a.getBoundingClientRect().top + scrollY - saved.top
            return top < innerHeight && top + a.clientHeight > 0
          })
          link?.focus({ preventScroll: true })
        }
        return saved
      }
      const target = to.hash
      const el = document.getElementById(target.slice(1))
      if (el)
        return {
          el,
          behavior:
            !from.matched.length ||
            !navigator.userActivation?.hasBeenActive ||
            matchMedia('(prefers-reduced-motion: reduce)').matches ||
            from.path !== to.path
              ? ('instant' as const)
              : ('smooth' as const),
        }
      return { top: 0, left: 0 }
    }
    if (from.path === to.path || !from.matched.length) return locate()
    const app = useNuxtApp()
    return new Promise((resolve) =>
      app.hooks.hookOnce('page:transition:finish', () => {
        requestAnimationFrame(() => resolve(locate()))
      }),
    )
  },
} satisfies RouterConfig
