import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const server = await preview({ preview: { host: '127.0.0.1', port: 4175 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
await mkdir('.qa', { recursive: true })
const desktop = { width: 1440, height: 900 },
  mobile = { width: 390, height: 844 }
async function page(opts = {}) {
  const p = await browser.newPage({
    viewport: desktop,
    reducedMotion: 'no-preference',
    permissions: ['clipboard-write', 'clipboard-read'],
    ...opts,
  })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 300))
  })
  p.setDefaultTimeout(8000)
  return p
}
const sleep = (p, ms = 950) => p.waitForTimeout(ms)
const shot = (p, name) => p.screenshot({ path: '.qa/' + name + '.png' })
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const nav = (p, label) => p.locator('nav').getByText(label, { exact: true }).click()
const waitPanel = async (p, route) => {
  await p.waitForURL('**/#' + route)
  await p.waitForSelector('aside')
  await sleep(p, 500)
  assert(await p.locator('aside').evaluate((o) => o.scrollWidth === o.clientWidth))
}
const close = async (p) => {
  await p.keyboard.press('Escape')
  await p.locator('aside').waitFor({ state: 'detached' })
  await sleep(p, 900)
}
async function checkTrack(p) {
  const body = await p.locator('aside').innerText()
  assert(body.includes('IN PRODUCTION — CASE STUDIES & DEMOS COMING SOON'))
  assert(body.includes('Scope boundaries') && body.includes('4-Layer Enterprise IP Safety'))
  assert(!/[$€£₱]|pricing|\d+ USD/i.test(body))
  for (const list of ['.steps', '.safety ol']) assert.equal(await p.locator(list + ' li').count(), 4)
  const title = await p.locator('aside h2').innerText()
  const track = new URL(p.url()).hash.slice(1)
  await p.getByRole('link', { name: 'Request Early Access / Intro Inquiry' }).click()
  await waitPanel(p, track.replace('consulting/', 'contact/'))
  const message = p.getByLabel('Your message')
  const draft = await message.inputValue()
  assert(draft.includes(title))
  const edited = draft + '\n\nProject A & B + 3D?'
  await message.fill(edited)
  const gmail = new URL(await p.getByRole('link', { name: 'Open Gmail' }).getAttribute('href'))
  const mail = new URL(await p.getByRole('link', { name: 'Open email app' }).getAttribute('href'))
  assert.equal(gmail.origin, 'https://mail.google.com')
  assert.equal(mail.protocol, 'mailto:')
  assert.equal(mail.pathname, 'jpcortes0423@gmail.com')
  assert.equal(gmail.searchParams.get('to'), mail.pathname)
  assert.equal(gmail.searchParams.get('su'), 'Early access / ' + title)
  assert.equal(mail.searchParams.get('subject'), gmail.searchParams.get('su'))
  for (const link of [mail, gmail]) assert.equal(link.searchParams.get('body'), edited)
  await p.getByRole('link', { name: 'Back to track' }).click()
  await waitPanel(p, track)
}
const pinPositions = (p) =>
  p.locator('.pin').evaluateAll((pins) =>
    pins.map((pin) => {
      const { x, y } = pin.getBoundingClientRect()
      return [Math.round(x), Math.round(y)]
    }),
  )
async function checkLight(p, before, on) {
  await p.getByRole('switch', { name: 'Desk lamp', checked: on }).waitFor()
  await sleep(p, 400)
  assert.deepEqual(await pinPositions(p), before, 'Changing the lighting moved the camera')
}
// Sample the rendered floor left of the desk, including the background behind the WebGL canvas.
async function floorColor(p) {
  const patch = await p.screenshot({ clip: { x: 135, y: 580, width: 50, height: 50 } })
  return p.evaluate(async (src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.drawImage(image, 0, 0, 1, 1)
    return Array.from(ctx.getImageData(0, 0, 1, 1).data)
  }, 'data:image/png;base64,' + patch.toString('base64'))
}
try {
  const p = await page()
  await p.goto(url)
  await p.waitForSelector('canvas')
  await p.waitForFunction(() => document.querySelector('#stats')?.textContent.includes('K TRIS'))
  await sleep(p)
  console.log('Desktop ready', await p.locator('#stats').innerText())
  assert.equal(await p.getByRole('switch', { name: 'Desk lamp' }).isChecked(), false)
  const off = await floorColor(p)
  await shot(p, 'desktop')
  assert.equal(await p.locator('.pin').count(), 6)
  assert.equal(await p.locator('[data-pin="0"] b').textContent(), '[01] 3D Game Assets')
  assert.match(await p.locator('[data-pin="1"] b').textContent(), /\[02\] 3D printables/)
  assert.match(await p.locator('[data-pin="2"] b').textContent(), /\[03\] AI & playables/)
  assert.equal(await p.locator('[data-pin="3"] b').textContent(), '[04] Work Gallery')
  // Exercise real raycasting without using the accessible hotspot buttons.
  const targets = [
    [0, 500, 415, 'consulting/game-assets'],
    [1, 998, 536, 'consulting/3d-printables'],
    [2, 1068, 433, 'consulting/no-code-gamedev'],
    [3, 748, 346, 'work'],
    [4, 542, 633, 'cv'],
    [5, 422, 320, 'light'],
  ]
  for (const [i, x, y, route] of targets) {
    await p.mouse.move(x, y)
    await sleep(p, 240)
    const hover = await p.locator('.pin.active').getAttribute('data-pin', { timeout: 2500 })
    assert.equal(hover, String(i), 'hover ' + route)
    const before = route === 'light' && (await pinPositions(p))
    await p.mouse.click(x, y)
    await p.mouse.move(20, 500)
    if (route === 'light') {
      await checkLight(p, before, true)
      await sleep(p, 700)
      await shot(p, 'lamp-on')
      const [red, green, blue] = await floorColor(p)
      assert(red > off[0] && green > off[1] && red > green && green > blue, 'Expected warm yellow floor light')
      await p.getByRole('switch', { name: 'Desk lamp' }).click()
      await checkLight(p, before, false)
    } else {
      await waitPanel(p, route)
      await sleep(p, 430)
      await shot(p, 'station' + i)
      if (route.includes('consulting')) await checkTrack(p)
      await close(p)
    }
    console.log('Mesh hover and click', route)
  }
  for (const name of ['Clay', 'Wireframe', 'PBR']) {
    await click(p, name)
    await sleep(p, 620)
    await shot(p, name)
    assert.equal(await p.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true')
  }
  await p.mouse.move(600, 490)
  await p.mouse.down()
  await p.mouse.move(740, 400, { steps: 10 })
  await p.mouse.up()
  await p.mouse.wheel(0, -200)
  await sleep(p, 950)
  const rotated = await pinPositions(p)
  await click(p, 'Toggle lighting')
  await checkLight(p, rotated, true)
  await click(p, 'Toggle lighting')
  await checkLight(p, rotated, false)
  await click(p, 'Reset camera')
  await sleep(p, 1100)
  await click(p, 'Viewport telemetry')
  assert(await p.locator('#stats').isHidden())
  await click(p, 'Viewport telemetry')
  for (const [lens, link, title] of [
    ['AI & Auto', 'GitHub', 'AI orchestration'],
    ['3D Art', 'ArtStation', '3D art'],
    ['All', 'ArtStation', '3D art'],
  ]) {
    await nav(p, 'Work')
    await waitPanel(p, 'work')
    await click(p.locator('.lens'), lens)
    assert.equal(await p.locator('.work > *').count(), 6)
    assert.equal(await p.locator('.links a').first().textContent(), link)
    assert.equal(await p.locator('.work small').first().textContent(), link)
    await nav(p, 'CV')
    await waitPanel(p, 'cv')
    assert((await p.locator('.matrix h4').first().textContent()).startsWith(title))
    console.log('Lens', lens)
  }
  await click(p, 'Copy Email')
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'jpcortes0423@gmail.com')
  await p.evaluate(() => {
    window.print = () => {
      document.body.dataset.print = 'yes'
    }
  })
  await click(p, 'Download CV (PDF)')
  assert.equal(await p.getAttribute('body', 'data-print'), 'yes')
  await p.emulateMedia({ media: 'print' })
  assert(await p.locator('header').isHidden())
  assert(await p.locator('.cv').isVisible())
  assert(!(await p.locator('.cv').innerText()).includes('[EDIT'))
  await p.pdf({ path: '.qa/cv.pdf', format: 'A4' })
  await p.emulateMedia({ media: 'screen' })
  await nav(p, 'Consulting')
  await waitPanel(p, 'consulting')
  assert.equal(await p.locator('.tracks a').count(), 3)
  await p.locator('.tracks a[href="#consulting/3d-printables"]').click()
  await waitPanel(p, 'consulting/3d-printables')
  await checkTrack(p)
  await nav(p, 'Contact')
  await waitPanel(p, 'contact')
  await shot(p, 'contact')
  await close(p)
  await click(p, '2D Fast View')
  await p.waitForSelector('.bento')
  assert.equal(await p.locator('canvas').count(), 0)
  await shot(p, 'lite')
  await nav(p, 'Work')
  await waitPanel(p, 'work')
  await click(p, 'Playables & WebGL')
  assert.equal(await p.locator('.work>*').count(), 1)
  await click(p, '3D Art')
  assert.equal(await p.locator('.work>*').count(), 6)
  await p.reload()
  await waitPanel(p, 'work')
  assert.equal(await p.locator('.lens button[aria-pressed=true]').textContent(), '3D Art')
  await close(p)
  await click(p, '3D View')
  await p.waitForSelector('canvas')
  await sleep(p)
  await p
    .locator('canvas')
    .evaluate((c) => c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext())
  await p.waitForSelector('.bento')
  await p.close()
  console.log('Controls, CV, contact, 2D and persistence verified')
  const m = await page({ viewport: mobile, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
  await m.goto(url)
  await m.waitForSelector('canvas')
  await m.waitForFunction(() => document.querySelector('#stats')?.textContent.includes('K TRIS'))
  await sleep(m, 650)
  assert.equal(await m.getByRole('switch', { name: 'Desk lamp' }).isChecked(), false)
  await shot(m, 'mobile')
  for (const [i, , , route] of targets) {
    const before = route === 'light' && (await pinPositions(m))
    await m.locator('[data-pin="' + i + '"]').tap()
    if (route === 'light') await checkLight(m, before, true)
    else {
      await waitPanel(m, route)
      if (route.includes('consulting')) await checkTrack(m)
      if (i === 1) await shot(m, 'mobile-figurine')
      if (i === 2) await shot(m, 'mobile-track')
      await click(m, 'Close panel')
      await sleep(m, 1050)
    }
  }
  await click(m, '2D Fast View')
  await shot(m, 'mobile-lite')
  await m.close()
  console.log('Mobile taps and tracks verified')
  for (const reducedMotion of ['reduce', 'no-preference']) {
    const fallback = await page({ reducedMotion })
    if (reducedMotion === 'no-preference')
      await fallback.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.startsWith('webgl') ? null : get.call(this, type, ...args)
        }
      })
    await fallback.goto(url + '#consulting/game-assets')
    await fallback.waitForSelector('.bento')
    await waitPanel(fallback, 'consulting/game-assets')
    await checkTrack(fallback)
    assert.equal(await fallback.locator('canvas').count(), 0)
    if (reducedMotion === 'reduce')
      assert(
        !(await fallback.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .some((r) => r.name.includes('StudioCanvas') || r.name.includes('three-')),
        )),
      )
    await fallback.close()
  }
  console.log('Reduced motion and unavailable WebGL verified')
  assert.deepEqual(errors, [])
  console.log('No console errors, warnings or page exceptions.')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
  server.httpServer.close()
}
