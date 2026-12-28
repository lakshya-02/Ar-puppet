import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const ios = process.argv.includes('--webkit')
const engine = ios ? webkit : chromium
const browser = await engine.launch(
  ios
    ? {}
    : { channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--enable-precise-memory-info'] },
)
try {
  await mkdir('output', { recursive: true })
  const page = await browser.newPage(ios ? devices['iPhone 12'] : devices['Pixel 5'])
  page.setDefaultTimeout(45000)
  page.on('pageerror', (error) => console.error(error))
  await page.goto(server.resolvedUrls.local[0] + 'checks/replay.html')
  const $ = (q) => page.locator('#' + q)
  const wait = () => page.waitForFunction(() => !document.querySelector('#start').disabled)
  async function save(id, width) {
    await wait()
    const message = await $('status').textContent()
    console.log(engine.name(), message)
    assert.ok(message.startsWith('{'), message)
    const stats = JSON.parse(message)
    assert.equal(stats.width, width)
    assert.ok(stats.bytes > 10000)
    assert.equal(stats.contacts, 73)
    const download = page.waitForEvent('download')
    await $(id).click()
    const file = await download
    await file.saveAs('output/' + engine.name() + '-' + file.suggestedFilename())
    await page.waitForFunction(() => document.querySelector('video').readyState >= 2)
    const meta = await page.locator('video').evaluate((v) => [v.videoWidth, v.videoHeight, v.duration])
    console.log(meta)
    assert.deepEqual(meta.slice(0, 2), [width, (width * 16) / 9])
    assert.ok(Math.abs(meta[2] - 15) < 1 || meta[2] === Infinity)
    return stats.contacts
  }
  await $('start').click()
  const contacts = await save('original', 720)
  const url = await $('original').getAttribute('href')
  await $('replay').click()
  await page.waitForTimeout(500)
  await $('cancel').click()
  await wait()
  assert.equal(await $('status').textContent(), 'Canceled')
  assert.equal(await $('original').getAttribute('href'), url)
  await $('replay').click()
  assert.equal(await save('enhanced', 1080), contacts)
  assert.equal(await $('original').getAttribute('href'), url)
} finally {
  await browser.close()
  await server.close()
}
