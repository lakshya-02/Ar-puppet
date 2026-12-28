import { clamp } from './tracking.js'

export const timpaniMapping = [1, 0, 4, 3, 2]

export class Timpani {
  drums = [1, 2].map(() => ({ depth: 0, armed: false, hit: -Infinity }))
  last = -Infinity
  neutral = null

  reset() {
    this.neutral = null
    this.last = -Infinity
    for (const drum of this.drums) {
      drum.armed = false
      drum.hit = -Infinity
      drum.depth = 0
    }
  }

  read(local, neutral, now, strike) {
    if (neutral !== this.neutral || now - this.last > 200) this.reset()
    const dt = clamp(now - this.last, 12, 80)
    this.neutral = neutral
    for (let i = 0; i < 2; i++) {
      const finger = i + 1
      const drum = this.drums[i]
      const depth = clamp((neutral[finger].y - local[finger].y) / 0.27, 0, 1)
      if (depth < 0.38) drum.armed = true
      if (depth === 1 && drum.armed) {
        drum.armed = false
        drum.hit = now
        strike(i, clamp(0.25 + ((depth - drum.depth) / dt) * 42, 0.25, 1))
      }
      drum.depth = depth
    }
    this.last = now
  }

  lift(index, now) {
    const { depth, hit } = this.drums[index]
    const phase = clamp((now - hit) / 160, 0, 1)
    const rebound = phase === 0 ? 0 : 0.8 * Math.sin(Math.PI * phase) * (1 - phase)
    return Math.max(1 - depth, rebound)
  }
}
