import peaks from './peaks.json'
import { metrics } from './showcase'

export const team = [
  { name: 'Alya', values: [95, 100, 90] },
  { name: 'Dika', values: [75, 80, 85] },
  { name: 'Rani', values: [85, 100, 80] },
]

export type Choices = { bill: number; card: number; person: number }
export const slices = 60
// The same four audio samples drive a bar in MUSA and a spoke in Contact.
export const waves = peaks.map((samples) =>
  Array.from({ length: slices }, (_, i) => Math.max(...samples.slice(i * 4, i * 4 + 4)) / 100),
)
export const cardColors = ['e43c18', 'fff0d5', '273cff', 'b4fb4e', 'ffbd15', 'd21d61']

// The score weights define the arcs. Scores control the light, never the arc size.
export const arcs = metrics.flatMap((metric, group) => {
  const count = Math.round((slices * metric.weight) / 100)
  return Array.from({ length: count }, (_, i) => ({
    group,
    start: i === 0,
    level: ((i + 0.5) * 100) / count,
  }))
})
export function spokeColor(i: number, card: number, person: number) {
  const { group, start, level } = arcs[i]!
  if (start) return 'ffffff'
  if (level > team[person]!.values[group]!) return '38405e'
  return cardColors[card] ?? '4967ff'
}
