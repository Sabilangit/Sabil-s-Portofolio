import { Bath, BookOpen, CupSoda, Gamepad2, ShoppingBag, Utensils } from '@lucide/vue'
import { type Project } from './data'

export type Scene = Project['showcase']['scene']
export const bills = [
  { amount: 5000, spoken: 'Lima ribu rupiah' },
  { amount: 10000, spoken: 'Sepuluh ribu rupiah' },
  { amount: 50000, spoken: 'Lima puluh ribu rupiah' },
] as const
export const needs = [
  { icon: Utensils, en: 'Eat', id: 'Makan', phrase: 'I want to eat!' },
  { icon: CupSoda, en: 'Drink', id: 'Minum', phrase: 'I want a drink!' },
  { icon: Bath, en: 'Bathe', id: 'Mandi', phrase: 'I want a bath!' },
  { icon: BookOpen, en: 'Study', id: 'Belajar', phrase: 'I want to study!' },
  { icon: Gamepad2, en: 'Play', id: 'Bermain', phrase: 'I want to play!' },
  { icon: ShoppingBag, en: 'Shop', id: 'Belanja', phrase: 'I want to shop!' },
]
export const metrics = [
  { en: 'Tasks', id: 'Tugas', weight: 40 },
  { en: 'On time', id: 'Tepat waktu', weight: 20 },
  { en: 'Peer reviews', id: 'Ulasan teman', weight: 40 },
]

export function arrowNavigation(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!delta) return
  const current = event.target
  const group = event.currentTarget
  if (!(current instanceof HTMLButtonElement) || !(group instanceof HTMLElement)) return
  const buttons = Array.from(group.querySelectorAll('button'))
  const next = buttons[(buttons.indexOf(current) + delta + buttons.length) % buttons.length]!
  event.preventDefault()
  next.focus({ preventScroll: true })
  next.click()
}
