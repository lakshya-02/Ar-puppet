// Short, in-memory Timpanist takes. Times are milliseconds from the first rendered frame.
const duration = 15000
const finite = Number.isFinite
const unit = (value) => finite(value) && value >= 0 && value <= 1

export class TimpaniTake {
  version = 1
  duration = duration
  frames = []
  strikes = []

  capture(time, motion, lifts, cameraX) {
    if (
      !finite(time) ||
      time < 0 ||
      time > duration ||
      !finite(cameraX) ||
      motion.length !== 5 ||
      !motion.every((p) => finite(p.x) && finite(p.y)) ||
      lifts.length !== 2 ||
      !lifts.every(unit)
    )
      throw Error('Invalid replay frame')
    const last = this.frames.at(-1)
    if (last && time < last.time) throw Error('Replay time moved backwards')
    // Cap sampling at 120 Hz, but retain both edges of a sub-frame contact.
    if (
      last &&
      time - last.time < 1000 / 120 &&
      lifts.every((lift, i) => (lift === 0) === (last.lifts[i] === 0))
    )
      return
    if (this.frames.length >= 2400) throw Error('Replay frame limit reached')
    this.frames.push({ time, motion: motion.map(({ x, y }) => ({ x, y })), lifts: [...lifts], cameraX })
  }

  strike(time, index, velocity) {
    if (
      !finite(time) ||
      time < (this.strikes.at(-1)?.time ?? 0) ||
      time > duration ||
      (index !== 0 && index !== 1) ||
      !unit(velocity)
    )
      throw Error('Invalid drum event')
    if (this.strikes.length >= 600) throw Error('Replay strike limit reached')
    this.strikes.push({ time, index, velocity })
  }

  // Each render pass owns its cursor. Sound events fire once even when display frames are skipped.
  player(audioLeadMs = 0) {
    if (!finite(audioLeadMs) || audioLeadMs < 0) throw Error('Invalid audio lead')
    if (!this.frames.length) throw Error('Empty take')
    let frame = 0,
      event = 0,
      last = -1
    return (time, strike) => {
      if (!finite(time) || time < 0 || time < last) throw Error('Invalid playback time')
      last = time
      while (event < this.strikes.length && this.strikes[event].time <= time + audioLeadMs) {
        const hit = this.strikes[event++]
        strike(hit.index, hit.velocity)
      }
      while (frame + 1 < this.frames.length && this.frames[frame + 1].time <= time) frame++
      return this.frames[frame]
    }
  }
}
