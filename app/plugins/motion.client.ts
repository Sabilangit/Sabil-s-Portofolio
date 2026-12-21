import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export default defineNuxtPlugin((nuxt) => {
  gsap.registerPlugin(ScrollTrigger)
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
    const lenis = new Lenis({ lerp: 0.14, prevent: (node) => node.tagName === 'DIALOG' })
    const tick = (s: number) => lenis.raf(s * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  })
  nuxt.hook('page:finish', () => {
    requestAnimationFrame(() => ScrollTrigger.refresh())
  })
  nuxt.hook('page:transition:finish', () => ScrollTrigger.refresh())
  return { provide: { gsap, ScrollTrigger } }
})
