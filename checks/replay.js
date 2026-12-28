import * as THREE from 'three'
import { buildActor } from '../src/puppet.js'
import { createRecording } from '../src/recording.js'
import { AudioEngine } from '../src/music.js'
import { Timpani } from '../src/timpani.js'
import { TimpaniTake } from '../src/replay.js'

const $ = (selector) => document.querySelector(selector)
const canvas = $('canvas')
const status = $('#status')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x192039)
const camera = new THREE.PerspectiveCamera(42, 9 / 16, 0.1, 60)
scene.add(new THREE.HemisphereLight(0xfff8ff, 0xc9caff, 1.7))
const light = new THREE.DirectionalLight(0xffe1bc, 2.5)
light.position.set(4, 8, 7)
scene.add(light)
function panel(x, y, z, w, h, d, color) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }))
  mesh.position.set(x, y, z)
  scene.add(mesh)
}
panel(0, -3.1, 0, 18, 0.2, 18, 0x865442)
panel(0, 2, -4, 18, 12, 0.3, 0x261838)
for (let i = -5; i <= 5; i++) panel(i, 2, -3.6, 0.8, 10, 0.3, 0x763345)
const actor = buildActor(scene, 'Timpanist')
const audio = new AudioEngine()
const emptyVideo = document.createElement('video')
const motion = Array.from({ length: 5 }, () => ({ x: 0, y: 0 }))
function render(frame, time) {
  camera.position.set(frame.cameraX, 1.7, 12)
  camera.lookAt(0, 0, 0)
  actor.update({
    frame: { x: 0, y: 0, angle: 0, side: 1, scale: 100 },
    motion: frame.motion,
    preview: false,
    alpha: 1,
    now: time,
    timpani: { lift: (i) => frame.lifts[i] },
  })
  renderer.render(scene, camera)
}
render({ motion, lifts: [1, 1], cameraX: 0 }, 0)

function roll(take) {
  const drums = new Timpani()
  const neutral = motion.map(() => ({ y: 0 }))
  const fingers = structuredClone(neutral)
  return (time, play) => {
    // Two independent finger curls, alternating every 200 ms.
    for (const index of [0, 1]) {
      const phase = (time - 400 - index * 200) % 400
      const down = Math.max(0, Math.min(1, phase / 85, (260 - phase) / 85))
      fingers[index + 1].y = -0.33 * down
    }
    drums.read(fingers, neutral, time, (i, v) => {
      take.strike(time, i, v)
      play(i, v)
    })
    motion[2].x = 0.16 * Math.sin(time / 380)
    const frame = {
      motion,
      lifts: [drums.lift(0, time), drums.lift(1, time)],
      cameraX: 1.3 * Math.sin(time / 2400),
    }
    take.capture(time, frame.motion, frame.lifts, frame.cameraX)
    return frame
  }
}

let saved
let cancel
const stop = () => cancel?.()
$('#cancel').onclick = stop
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
function clearLink(link) {
  if (link.href) URL.revokeObjectURL(link.href)
  link.removeAttribute('href')
  link.hidden = true
}
window.addEventListener('pagehide', () => {
  stop()
  clearLink($('#original'))
  clearLink($('#enhanced'))
})

async function run(replay) {
  if (cancel) return
  const take = replay ? saved : new TimpaniTake()
  const width = replay ? 1080 : 720
  const video = $('video')
  video.pause()
  video.hidden = true
  canvas.hidden = false
  $('#start').disabled = $('#replay').disabled = true
  $('#cancel').disabled = false
  let recording,
    request,
    canceled = false,
    started,
    peak = 0,
    frames = 0,
    contacts = 0
  cancel = () => {
    canceled = true
    recording?.cancel()
  }
  status.textContent = replay ? 'Rendering replay…' : 'Recording roll…'
  try {
    if (!window.AudioContext) throw Error('Web Audio is unavailable in this browser.')
    if (!(await audio.enable())) throw Error('Audio unavailable')
    if (canceled) return
    renderer.setSize(width, (width * 16) / 9, false)
    const track = audio.recording()
    try {
      recording = createRecording({
        stage: { clientWidth: canvas.width, clientHeight: canvas.height },
        video: emptyVideo,
        puppet: canvas,
        mirrored: () => false,
        audio: track,
      })
    } catch (error) {
      track.release()
      throw error
    }
    // shortcut: compensate measured desktop Chrome WebM lag until phone encoders are profiled.
    const audioLead = recording.mimeType.includes('webm') ? 50 : 0
    const sample = replay ? take.player(audioLead) : roll(take)
    const result = recording.start()
    const strike = (index, velocity) => {
      contacts++
      audio.playTimpani(index, velocity)
    }
    const step = (now) => {
      if (canceled) return
      try {
        started ??= now
        const time = now - started
        if (time >= take.duration) {
          void recording.stop()
          return
        }
        const frame = sample(time, strike)
        render(frame, time)
        recording.capture(time)
        frames++
        peak = Math.max(peak, performance.memory?.usedJSHeapSize || 0)
        request = requestAnimationFrame(step)
      } catch (error) {
        status.textContent = error.message
        recording.cancel()
      }
    }
    request = requestAnimationFrame(step)
    const blob = await result
    if (canceled) return
    const link = $(replay ? '#enhanced' : '#original')
    if (!replay) {
      saved = take
      clearLink($('#enhanced'))
    }
    clearLink(link)
    link.href = URL.createObjectURL(blob)
    link.download = (replay ? 'replay' : 'original') + (blob.type.includes('mp4') ? '.mp4' : '.webm')
    link.hidden = false
    video.src = link.href
    video.hidden = false
    canvas.hidden = true
    const elapsed = performance.now() - started
    status.textContent = JSON.stringify({
      width,
      elapsedMs: Math.round(elapsed),
      contacts,
      frames,
      peakJsMB: peak ? Math.round(peak / 1e6) : null,
      bytes: blob.size,
      format: blob.type,
    })
  } catch (error) {
    if (!canceled) status.textContent = error.message
  } finally {
    cancelAnimationFrame(request)
    audio.stop()
    if (canceled) status.textContent = 'Canceled'
    cancel = null
    $('#cancel').disabled = true
    $('#start').disabled = false
    $('#replay').disabled = !saved
  }
}
$('#start').onclick = () => run(false)
$('#replay').onclick = () => run(true)
