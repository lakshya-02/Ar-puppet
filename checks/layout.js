import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
const violations = []
const screens = process.env.SCREENSHOTS
async function check(type) {
  const chrome = type === chromium
  const browser = await type.launch(
    chrome
      ? {
          channel: process.env.PUPPET_BROWSER || 'chrome',
          args: ['--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream'],
        }
      : type === webkit && process.platform === 'win32'
        ? // Windows WebKit intermittently crashes resizing the Duo canvas with compositing disabled.
          { ignoreDefaultArgs: ['--disable-accelerated-compositing'] }
        : {},
  )
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, colorScheme: 'light' })
    p.setDefaultTimeout(20000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const $ = (q) => p.locator(q)
    async function inspect(label, audit = true) {
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(420)
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        label + ' overflow',
      )
      if (!chrome) return
      if (screens) await p.screenshot({ path: 'docs/screens/' + label + '.jpg', quality: 88 })
      if (!audit) return
      await p.evaluate(axe)
      const issues = await p.evaluate(async () =>
        (
          await window.axe.run({
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          })
        ).violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary])]),
      )
      if (issues.length) violations.push([label, issues])
    }
    await p.goto(server.resolvedUrls.local[0])
    await inspect('landing-light')
    assert.equal(await $('video').count(), 1)
    assert.equal(await $('footer a[href="http://lakshya02.in"]').innerText(), 'Contact me')
    const video = $('video')
    assert.deepEqual(await video.evaluate((v) => [v.controls, v.paused, v.autoplay, v.loop, v.muted]), [
      true,
      true,
      false,
      false,
      false,
    ])
    assert.equal(await $('details').count(), 1)
    assert.equal(await $('h1').textContent(), 'What is Puppet Studio?')
    const copyBox = await $('.copy').boundingBox()
    const videoBox = await video.boundingBox()
    assert.ok(videoBox.x + videoBox.width < copyBox.x)
    assert.ok(videoBox.y + videoBox.height < 768)
    assert.ok(Math.abs(videoBox.width / videoBox.height - 16 / 9) < 0.01)
    if (chrome) {
      await video.evaluate(async (v) => {
        v.textTracks[0].mode = 'showing'
        await v.play()
      })
      await p.waitForFunction(() => {
        const v = document.querySelector('video')
        return v.currentTime > 0.1 && v.textTracks[0].cues?.length > 0
      })
      await video.evaluate((v) => v.pause())
    }
    await $('#privacy summary').click()
    assert.equal(await $('#privacy').getAttribute('open'), '')
    await $('#privacy summary').click()
    await $('#theme').click()
    await inspect('landing-dark')
    await p.setViewportSize({ width: 390, height: 844 })
    await inspect('landing-mobile', false)
    const mobileCopyBox = await $('.copy').boundingBox()
    const mobileVideoBox = await video.boundingBox()
    assert.ok(mobileVideoBox.y + mobileVideoBox.height < mobileCopyBox.y)
    assert.ok(Math.abs(mobileVideoBox.width / mobileVideoBox.height - 16 / 9) < 0.01)
    await $('#launch').focus()
    await p.keyboard.press('Enter')
    await p.waitForURL('**/studio.html')
    await p.waitForFunction(
      () => document.querySelector('.dot')?.style.left || document.querySelector('#camera').disabled,
    )
    assert.equal(await $('#theme').getAttribute('aria-pressed'), 'true')
    if (await $('#camera').isDisabled()) {
      assert.match(await $('#notice').innerText(), /WebGL/)
      console.log(type.name(), 'landing + WebGL unavailable fallback')
      assert.deepEqual(errors, [])
      return
    }
    async function studioControlLayout() {
      const hint = await $('#hint').boundingBox()
      const clean = await $('#clean-preview').boundingBox()
      const tools = await $('#stage-tools').boundingBox()
      assert.ok(hint && clean && tools, 'rehearsal guidance and preview actions stay visible')
      const outside = await $('#stage-tools').evaluate(
        (tools) => tools.parentElement.id === 'mobile-stage-tools',
      )
      if (outside) {
        const stageBox = await $('#stage').boundingBox()
        assert.ok(tools.y >= stageBox.y + stageBox.height, 'portrait controls must not cover the puppet')
        assert.ok(hint.y + hint.height <= clean.y || hint.x + hint.width <= clean.x)
      } else assert.ok(hint.y + hint.height <= clean.y, 'rehearsal guidance must not overlap controls')
      assert.ok(hint.x >= tools.x && hint.x + hint.width <= tools.x + tools.width)
      const emptyStatus = await $('#recording-status').boundingBox()
      assert.ok(emptyStatus.width <= 1 && emptyStatus.height <= 1, 'empty live region consumes no space')
      assert.ok(await $('#cast-label').isVisible())
      assert.ok(await $('#character').isHidden())
      assert.deepEqual(await $('#modes button').allTextContents(), ['Music', 'Solo', 'Duo', 'Drums'])
      assert.ok(await $('#reset').isHidden())
      assert.ok(await $('#cast-description').isVisible())
      assert.ok(await $('#play').isHidden())
      assert.ok(await $('#specialty').isHidden())
      assert.ok(await $('#players').isHidden())
      assert.ok(await $('#intro').isHidden())
      assert.ok(await $('#motion-style-status').isHidden())
      assert.ok(await $('#assist').isHidden())
      assert.ok(await $('#volume').isHidden())
      assert.ok(await $('#mute').isHidden())
      assert.ok(await $('#mode-guide').isVisible())
      assert.ok(await $('#preset').isHidden())
      assert.ok(await $('#calibrate').isHidden())
      assert.ok(await $('#more-tools > summary').isVisible())
      assert.ok(await $('#animation summary').isHidden())
      assert.ok(await $('#advanced > summary').isHidden())
    }
    assert.equal(await $('#cast-label').innerText(), 'Guitarist')
    assert.equal(await $('#modes button[aria-pressed="true"]').innerText(), 'Music')
    await $('#modes').getByText('Solo', { exact: true }).click()
    await inspect('studio-mobile')
    await studioControlLayout()
    await p.setViewportSize({ width: 844, height: 390 })
    await inspect('landscape', false)
    await p.setViewportSize({ width: 1366, height: 768 })
    await inspect('solo-dark')
    await $('#theme').click()
    await inspect('solo-light')
    await studioControlLayout()
    await $('#more-tools > summary').click()
    assert.ok(await $('#reset').isVisible())
    assert.ok(await $('#intro a').isVisible())
    assert.equal(await $('#intro a').getAttribute('href'), '/#privacy')
    assert.ok(await $('#animation summary').isVisible())
    await $('#advanced > summary').click()
    assert.ok(await $('#assist').isVisible())
    assert.ok(await $('#motion-style-status').isVisible())
    assert.ok(await $('#preset').isVisible())
    assert.equal(await $('#preset').inputValue(), 'Auto')
    assert.deepEqual(await $('#preset option:not([hidden])').allTextContents(), [
      'Auto',
      'Classic Wooden Marionette',
      'Natural Swing',
      'Loose Ragdoll',
    ])
    await $('#preset').selectOption('Natural Swing')
    assert.match(await $('#motion-style-status').innerText(), /Manual: Natural Swing/)
    await $('#preset').selectOption('Auto')
    assert.match(await $('#motion-style-status').innerText(), /Auto: Classic/)
    assert.ok(await $('#quality').isHidden())
    await $('#fine-tune > summary').click()
    const fields = await p.evaluate(() =>
      ['#preset', '#quality'].map((id) => document.querySelector(id).getBoundingClientRect().x),
    )
    assert.ok(
      Math.max(...fields) - Math.min(...fields) < 2,
      'advanced dropdowns should align: ' + fields.join(', '),
    )
    assert.equal(await p.evaluate(() => localStorage.getItem('theme')), 'light')
    await $('#help').focus()
    await p.keyboard.press('Enter')
    await $('dialog').waitFor()
    assert.equal(await $('#instructions ol > li').count(), 4)
    assert.ok((await $('#instructions').innerText()).trim().split(/\s+/).length <= 100)
    assert.match(await $('#instructions').innerText(), /optional offline English voice/)
    await inspect('studio-quick-guide')
    await p.keyboard.press('Escape')
    await $('dialog').waitFor({ state: 'hidden' })
    await $('#expand').click()
    await p.keyboard.press('Escape')
    assert.equal(await $('.expanded').count(), 0)
    // A touch user must be able to exit expanded clean preview directly.
    await $('#expand').click()
    await $('#clean-preview').click()
    assert.ok(await $('#expand').isVisible())
    assert.equal(await $('#expand').getAttribute('aria-label'), 'Exit expanded stage')
    await $('#expand').click()
    assert.equal(await $('.expanded').count(), 0)
    assert.ok(await $('#expand').isHidden())
    // Clean preview must not conceal an actionable error banner.
    await p.evaluate(() => {
      const notice = document.querySelector('#notice')
      notice.textContent = 'Camera permission denied'
      notice.hidden = false
    })
    assert.ok(await $('#notice').isVisible())
    await p.evaluate(() => {
      const notice = document.querySelector('#notice')
      notice.textContent = ''
      notice.hidden = true
    })
    await $('#clean-preview').click()
    const dot = $('.dot').first()
    const x = await dot.evaluate((b) => b.style.left)
    await dot.press('ArrowRight')
    await p.waitForFunction((x) => document.querySelector('.dot').style.left !== x, x)
    for (const quality of ['Performance', 'High Quality', 'Auto'])
      await $('#quality').selectOption(quality)
    await p.evaluate(() => {
      for (let i = 0; i < 15; i++) document.querySelectorAll('#modes button')[i % 3].click()
    })
    await $('#fine-tune > summary').click()
    await $('#advanced > summary').click()
    await $('#reset').click()
    for (const name of ['Duo', 'Music', 'Solo']) {
      if (name === 'Duo') await $('#theme').click()
      await $('#modes').getByText(name, { exact: true }).click()
      assert.ok(await $('#character').isHidden())
      assert.ok(await $('#character').isDisabled())
      assert.equal(
        await $('#cast-label').innerText(),
        { Duo: 'Kathputli + Folk Dancer', Music: 'Guitarist', Solo: 'Street Star' }[name],
      )
      assert.equal(await $('#theatre').isVisible(), name === 'Duo')
      assert.equal(await $('#stage.theatre').count(), name === 'Duo' ? 1 : 0)
      assert.equal(await $('#guitar').isVisible(), name === 'Music')
      assert.ok(await $('#reset').isVisible())
      assert.equal(await $('#advanced-motion-slot').locator('#assist').count(), 1)
      assert.equal(await $('#advanced-audio-slot').locator('#volume').count(), 1)
      assert.ok(await $('#cast-description').isVisible())
      assert.ok(await $('#chord').isHidden())
      await $('#advanced > summary').click()
      assert.ok(await $('#import').isHidden())
      assert.ok(await $('#quality').isHidden())
      await $('#fine-tune > summary').click()
      assert.equal(await $('#guitar-tuning').isVisible(), name === 'Music')
      if (name === 'Music') {
        assert.ok(await $('#chord').isVisible())
        assert.ok(await $('#autoChord').isVisible())
        assert.ok(await $('#strumGain').isVisible())
        assert.ok(await $('#play').isVisible())
      }
      await $('#fine-tune > summary').click()
      await $('#advanced > summary').click()
      await inspect(name.toLowerCase())
      const glass = () =>
        $('#stage-tools').evaluate((el) => getComputedStyle(el).backdropFilter || 'none')
      const supportsGlass = await p.evaluate(
        () =>
          CSS.supports('backdrop-filter', 'blur(10px)') &&
          !matchMedia('(prefers-reduced-transparency: reduce)').matches,
      )
      if (name === 'Duo') {
        if (supportsGlass) assert.match(await glass(), /blur\(12px\)/)
        assert.ok((await $('#drapes').isVisible()) && (await $('#boards').isVisible()))
        await $('#clean-preview').click()
        assert.ok(await $('#mode-guide').isHidden())
        assert.equal(await glass(), 'none')
        assert.ok((await $('#drapes').isVisible()) && (await $('#boards').isVisible()))
        await $('#clean-preview').click()
        await $('#theme').click()
        await inspect('duo-light')
        await p.setViewportSize({ width: 390, height: 844 })
        await inspect('duo-mobile')
        if (supportsGlass) assert.match(await glass(), /blur\(8px\)/)
        await p.setViewportSize({ width: 1366, height: 768 })
        await $('#theme').click()
      } else assert.equal(await glass(), 'none')
    }
    if (chrome) {
      await p.context().grantPermissions([])
      await $('#camera').click()
      await p.getByText(/permission denied/).waitFor()
      await inspect('permission', false)
      assert.ok(await $('#import').isHidden())
      await p.evaluate(() => {
        window.loss = document
          .querySelector('#overlay canvas')
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context')
        window.loss.loseContext()
      })
      await p.getByText(/Graphics interrupted/).waitFor()
      await p.evaluate(() => window.loss.restoreContext())
      await p.waitForFunction(() => !document.querySelector('#camera').disabled)
    }
    if (chrome) {
      // CSS viewport width alone must not hide Duo on a narrow desktop window.
      const profiles = [
        {
          phone: true,
          viewport: { width: 390, height: 844 },
          screen: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        },
        {
          phone: false,
          viewport: { width: 768, height: 1024 },
          screen: { width: 768, height: 1024 },
          isMobile: true,
          hasTouch: true,
        },
        {
          phone: false,
          viewport: { width: 390, height: 844 },
          screen: { width: 1366, height: 768 },
          isMobile: false,
          hasTouch: false,
        },
      ]
      for (const { phone, ...options } of profiles) {
        const device = await browser.newPage(options)
        try {
          await device.goto(new URL('studio.html', server.resolvedUrls.local[0]).href)
          const modes = device.locator('#modes button:visible')
          await device.locator('#cast-label').waitFor()
          await device.waitForFunction(() => document.querySelector('.dot')?.style.left)
          assert.deepEqual(
            await modes.allTextContents(),
            phone ? ['Guitarist', 'Kathputli', 'Timpanist'] : ['Music', 'Solo', 'Duo', 'Drums'],
          )
          assert.equal(
            await device.locator('#modes button[aria-pressed="true"]').innerText(),
            phone ? 'Guitarist' : 'Music',
          )
          assert.equal(await device.locator('#cast-label').innerText(), 'Guitarist')
          if (phone) {
            await device.locator('#modes').getByText('Kathputli', { exact: true }).click()
            await device.setViewportSize({ width: 844, height: 390 })
            assert.deepEqual(await modes.allTextContents(), ['Guitarist', 'Kathputli', 'Timpanist'])
            assert.equal(
              await device.locator('#modes button[aria-pressed="true"]').innerText(),
              'Kathputli',
            )
          }
          assert.ok(await device.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        } finally {
          await device.close()
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(type.name(), browser.version(), 'interactive preview passed')
  } finally {
    await browser.close()
  }
}
try {
  for (const type of [chromium, firefox, webkit]) await check(type)
  assert.deepEqual(violations, [])
} finally {
  console.log(JSON.stringify(violations))
  await server.close()
}
