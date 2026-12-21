export function useMotion(setup: (gsap: typeof import('gsap').gsap) => void | (() => void)) {
  const app = useNuxtApp()
  let context: ReturnType<typeof app.$gsap.matchMedia>
  onMounted(() => {
    context = app.$gsap.matchMedia()
    context.add('(prefers-reduced-motion: no-preference)', () => setup(app.$gsap))
  })
  onBeforeUnmount(() => context?.revert())
}
