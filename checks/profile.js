import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'
import { preview } from 'vite'
import { resolve } from 'node:path'

const fixture = process.env.PUPPET_CAMERA
if (!fixture) throw Error('Set PUPPET_CAMERA to a synthetic two-hand Y4M fixture')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: process.env.PUPPET_BROWSER || 'chrome',
  args: [
    '--use-fake-device-for-media-stream',
    '--use-file-for-fake-video-capture=' + resolve(fixture),
    '--enable-precise-memory-info',
    '--enable-unsafe-swiftshader',
  ],
})
try {
  for (const [name, options] of [
    ['desktop', { viewport: { width: 1366, height: 768 } }],
    ['Pixel 5 viewport', devices['Pixel 5']],
    ['iPhone 12 viewport', devices['iPhone 12']],
  ]) {
    const page = await browser.newPage({ ...options, permissions: ['camera'] })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript(() => {
      const sample = (window.profile = { frames: [], heap: [], responses: [], mutations: 0 })
      const prototype = WebGL2RenderingContext.prototype
      const draw = prototype.drawElements
      let pending = false
      let input
      document.addEventListener(
        'keydown',
        (event) => {
          if (event.target.matches('.dot')) input = performance.now()
        },
        true,
      )
      prototype.drawElements = function (...args) {
        if (!pending) {
          pending = true
          const now = performance.now()
          sample.frames.push(now)
          if (input) sample.responses.push(now - input)
          input = null
          sample.heap.push(performance.memory.usedJSHeapSize)
          queueMicrotask(() => {
            pending = false
          })
        }
        return draw.apply(this, args)
      }
      document.addEventListener('DOMContentLoaded', () => {
        new MutationObserver((entries) => {
          sample.mutations += entries.length
        }).observe(document.querySelector('aside'), { subtree: true, attributes: true, childList: true })
      })
    })
    await page.goto(server.resolvedUrls.local[0] + 'studio.html')
    await page.locator('#modes').getByText('Drums').click()
    const marker = page.locator('.dot:visible').nth(1)
    for (let i = 0; i < 8; i++) {
      await marker.press(i < 4 ? 'ArrowDown' : 'ArrowUp')
      await page.waitForTimeout(70)
    }
    await page.locator('#camera').click()
    await page.getByText('Tracking hand', { exact: true }).waitFor({ timeout: 45000 })
    await page.locator('#debug').evaluate((el) => {
      el.checked = true
      el.onchange()
    })
    await page.waitForTimeout(1100)
    const start = await page.evaluate(() => {
      const s = window.profile
      s.mutations = 0
      return { firstFrameMs: Math.round(s.frames[0]), offset: s.frames.length }
    })
    await page.waitForTimeout(Number(process.env.PROFILE_MS || 5000))
    const stats = await page.evaluate(({ firstFrameMs, offset }) => {
      const { frames, heap, responses, mutations } = window.profile
      const times = frames.slice(offset)
      const intervals = times.slice(1).map((t, i) => t - times[i])
      const p95 = (list) => list.sort((a, b) => a - b)[Math.floor(list.length * 0.95)]
      return {
        firstFrameMs,
        frames: times.length,
        fps: Math.round((intervals.length * 1000) / (times.at(-1) - times[0])),
        frameP95Ms: p95(intervals),
        inputToDrawP95Ms: p95(responses),
        peakJsHeapMB: Math.round(Math.max(...heap) / 1e6),
        panelMutations: mutations,
        tracking: document.querySelector('#metrics').innerText.split('\n').slice(0, 2),
      }
    }, start)
    console.log(JSON.stringify({ name, ...stats }))
    assert.ok(stats.frames > 0 && Number.isFinite(stats.inputToDrawP95Ms))
    await page.locator('#camera').click()
    await page.close()
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
  await server.close()
}
