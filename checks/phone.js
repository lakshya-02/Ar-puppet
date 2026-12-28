import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream'],
})
try {
  const page = await browser.newPage({
    ...devices['iPhone 12'],
    permissions: ['camera'],
    locale: 'en-US',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    navigator.canShare = () => false
    const media = navigator.mediaDevices
    const get = media.getUserMedia.bind(media)
    let deny = true
    media.getUserMedia = async (options) => {
      if (deny) {
        deny = false
        throw new DOMException('Denied', 'NotAllowedError')
      }
      return get(options)
    }
  })
  page.setDefaultTimeout(12000)
  const $ = (selector) => page.locator(selector)
  await page.goto(server.resolvedUrls.local[0] + 'studio.html')
  await $('.dot:visible').first().waitFor()
  const cast = $('#modes button:visible')
  assert.deepEqual(await cast.allTextContents(), ['Guitarist', 'Kathputli', 'Timpanist'])
  await $('#language').click()
  assert.deepEqual(await cast.allTextContents(), ['गिटार वादक', 'कठपुतली', 'टिम्पनी वादक'])
  for (const [index, move] of ['strum', 'tilt', 'curl'].entries()) {
    await cast.nth(index).click()
    assert.equal(await $('#cast-label').innerText(), await cast.nth(index).innerText())
    await $('#show-move').click()
    assert.equal(await $('#hand-cue svg').getAttribute('data-move'), move)
    await $('#replay-move').click()
    await $('#instructions form button').click()
  }
  const finger = $('.dot:visible').nth(1)
  const box = await finger.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 50, { steps: 6 })
  await page.mouse.up()
  await page.waitForFunction(
    (initial) => document.querySelectorAll('.dot')[1].getBoundingClientRect().y > initial + 10,
    box.y,
  )
  await $('#camera').click()
  await $('#notice').waitFor()
  assert.match(await $('#notice').innerText(), /अनुमति/)
  assert.match(await $('#camera').innerText(), /कोशिश/)
  await $('#camera').click()
  await page.waitForFunction(() => document.querySelector('#stage video').srcObject?.active)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await $('#stage video').evaluate((v) => v.srcObject), null)
  assert.match(await $('#notice').innerText(), /टैब/)
  await $('#record-video').click()
  await page.waitForTimeout(1100)
  await $('#record-video').click()
  await $('#share-video').waitFor()
  await $('#share-video').click()
  assert.match(await $('#recording-status').innerText(), /सहेजें/)
  await page.evaluate(() => {
    navigator.canShare = ({ files }) => files[0].size > 0
    navigator.share = async ({ files }) => {
      window.shared = files[0].name
    }
  })
  await $('#share-video').click()
  assert.equal(
    await page.evaluate(() => window.shared),
    await $('#download-recording').getAttribute('download'),
  )
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    assert.equal(await $('#character').inputValue(), 'Timpanist')
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'overflow at ' + width,
    )
    for (const id of ['camera', 'language', 'show-move', 'record-video', 'share-video']) {
      await $('#' + id).click({ trial: true })
    }
  }
  await $('#language').click()
  assert.equal(await $('#cast-label').innerText(), 'Timpanist')
  await $('#language').click()
  await page.reload()
  await page.waitForFunction(() => document.documentElement.lang === 'hi')
  assert.equal(await $('#cast-label').innerText(), 'गिटार वादक')
  assert.deepEqual(errors, [])
  console.log(
    'Phone picker, gestures, Hindi, retry, background release, recording, share and rotation passed',
  )
} finally {
  await browser.close()
  await server.close()
}
