/** Lightweight, opt-in Web Audio micro-interaction sound engine (muted by default). */
class UiAudio {
  #ctx: AudioContext | null = null
  #enabled = false

  get enabled() {
    return this.#enabled
  }

  setEnabled(next: boolean) {
    this.#enabled = next
    if (next && !this.#ctx && typeof window !== 'undefined') {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (Ctor) {
        try {
          this.#ctx = new Ctor()
        } catch {
          this.#ctx = null
        }
      }
    }
    if (next && this.#ctx?.state === 'suspended') {
      void this.#ctx.resume().catch(() => {})
    }
    if (next) this.play('toggle')
  }

  play(kind: 'hover' | 'click' | 'open' | 'toggle') {
    if (!this.#enabled || !this.#ctx || this.#ctx.state !== 'running') return
    try {
      const now = this.#ctx.currentTime
      const osc = this.#ctx.createOscillator()
      const gain = this.#ctx.createGain()
      osc.connect(gain)
      gain.connect(this.#ctx.destination)

      if (kind === 'hover') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(520, now)
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.045)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.018, now + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
        osc.start(now)
        osc.stop(now + 0.06)
      } else if (kind === 'click') {
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(340, now)
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.07)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.035, now + 0.006)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
        osc.start(now)
        osc.stop(now + 0.085)
      } else if (kind === 'open') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(280, now)
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.16)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.03, now + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
        osc.start(now)
        osc.stop(now + 0.19)
      } else {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(420, now)
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.09)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.024, now + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
        osc.start(now)
        osc.stop(now + 0.12)
      }
    } catch {
      /* Never let optional audio disrupt UI interactions. */
    }
  }
}

export const uiAudio = new UiAudio()
