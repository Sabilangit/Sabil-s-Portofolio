import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const base = process.env.PORTFOLIO_URL || 'http://localhost:3000/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--disable-webgl'] })
async function check(width, height, reducedMotion) {
  const touch = width < 801
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion,
  })
  page.setDefaultTimeout(8500)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 190))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  const hit = (selector) => (touch ? page.tap(selector) : page.click(selector))
  const wait = (fn) => page.waitForFunction(fn)
  const goto = async (path) => {
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
  }
  const fits = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert(overflow <= 1, 'Page too wide ' + page.url() + ' by ' + overflow)
  }
  try {
    await goto('')
    await fits()
    // The full hero remains visible without WebGL and with reduced motion.
    const poster = await page.locator('.duo-poster img').evaluate(async (img) => {
      await img.decode()
      return [img.currentSrc.split('/').pop(), getComputedStyle(img).opacity]
    })
    assert.deepEqual(poster, [width / height <= 0.8 ? 'duo-sm.webp' : 'duo.webp', '1'])
    assert.equal(await page.locator('.hero-art canvas').count(), 0)
    await hit('.dial')
    await wait(() => Math.abs(document.querySelector('#musa').getBoundingClientRect().top) < 3)
    const covers = await page.locator('.cover').evaluateAll(async (links) => {
      return Promise.all(
        links.map(async (link) => {
          const layers = [...link.querySelectorAll('.project-art img')]
          await Promise.all(
            layers.map((img) => {
              img.loading = 'eager'
              return img.decode()
            }),
          )
          const title = link.querySelector('.cover-name').getBoundingClientRect()
          const rect = link.getBoundingClientRect()
          return {
            files: layers.map((img) => img.currentSrc.split('/').pop()),
            overlay: getComputedStyle(link.querySelector('.ink')).visibility,
            fits: title.left >= rect.left - 8 && title.right <= rect.right + 8,
          }
        }),
      )
    })
    assert.equal(covers.length, 3)
    for (const [i, name] of ['musa', 'kompak', 'kontribusiq'].entries()) {
      const file = name + (width / height <= 0.9 ? '-sm' : '')
      assert.deepEqual(covers[i].files, [file + '.webp', file + '-ink.webp'])
      assert.equal(covers[i].overlay, reducedMotion === 'reduce' ? 'hidden' : 'visible')
      assert(covers[i].fits, 'Clipped project title: ' + name)
    }
    await page.focus('.notes button:first-child')
    await page.keyboard.press('ArrowRight')
    await wait(() => document.querySelector('audio')?.src.endsWith('/10000.mp3'))
    await wait(() => document.querySelector('audio')?.currentTime > 0)
    await hit('.player button')
    await wait(() => document.querySelector('audio')?.paused)
    await hit('.keys button:first-child')
    await page.focus('.keys button:first-child')
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.textContent('.response'), 'Aku mau belanja!')
    for (const [n, score] of [94, 80, 86, 94, 80].entries()) {
      await hit('.people button:nth-child(' + ((n % 3) + 1) + ')')
      assert.equal(await page.textContent('.person strong'), String(score))
    }
    await page.locator('.kontribusiq.demo .link:first-child').scrollIntoViewIfNeeded()
    const start = await page.evaluate(() => scrollY)
    await hit('.kontribusiq.demo .link:first-child')
    await page.waitForSelector('.study')
    await wait(() => scrollY < 2)
    await fits()
    assert.equal(await page.textContent('.person strong'), '80')
    await page.goBack()
    await page.waitForSelector('#kontribusiq')
    await wait(() => document.querySelector('.person')?.getBoundingClientRect().top < innerHeight)
    assert(Math.abs((await page.evaluate(() => scrollY)) - start) < 8, 'Back position was lost')
    await hit('.site-header button')
    await hit('.options button:first-child')
    await hit('.options button:nth-child(2)')
    await page.keyboard.press('Escape')
    await wait(
      () => document.documentElement.lang === 'en' && document.documentElement.dataset.theme === 'dark',
    )
    await hit('.site-header button')
    await hit('.menu nav a:nth-child(2)')
    await page.waitForSelector('.gallery')
    await wait(() => scrollY < 2)
    await hit('.gallery-nav button')
    await hit('dialog[open] nav a:first-child')
    await page.waitForSelector('.study .musa')
    await wait(() => scrollY < 2)
    assert.equal(await page.getAttribute('.notes button:nth-child(2)', 'aria-pressed'), 'true')
    await hit('.next')
    await page.waitForSelector('.study .kompak')
    await wait(() => scrollY < 2)
    assert.equal(await page.textContent('.response'), 'I want to shop!')
    await hit('.site-header button')
    await hit('.menu nav a:nth-child(3)')
    await page.waitForSelector('.portrait')
    await fits()
    await hit('details summary')
    await hit('.reel')
    await wait(() => document.querySelector('.cinema video')?.currentTime > 0)
    await page.keyboard.press('Escape')
    await wait(() => !document.querySelector('.cinema video'))
    await hit('.site-header a[href$="#contact"]')
    await wait(() => document.querySelector('footer').getBoundingClientRect().top < 3)
    await hit('.site-header button')
    await hit('.menu nav a:nth-child(4)')
    await page.waitForSelector('.lab')
    await hit('.lab-tools button:nth-child(2)')
    await hit('.piece')
    assert.equal(await page.textContent('.piece strong'), 'Sepuluh ribu rupiah')
    await hit('.lab-tools button:nth-child(3)')
    await hit('.piece')
    await fits()
    for (const [hash, slug] of [
      ['01', 'kontribusiq'],
      ['02', 'musa'],
      ['03', 'kompak'],
    ]) {
      await goto('#project-' + hash)
      await page.waitForFunction(
        (slug) => Math.abs(document.getElementById(slug).getBoundingClientRect().top) < 4,
        slug,
      )
    }
    await page.reload()
    await wait(() => document.documentElement.lang === 'en')
    await fits()
    assert.deepEqual(errors, [])
    console.log('PASS', width, height, reducedMotion)
  } catch (e) {
    console.error('Failed', width, height, page.url(), await page.evaluate(() => scrollY), errors)
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const spec of process.argv.slice(2).length
    ? process.argv.slice(2)
    : ['1440x900', '390x844', '320x568r']) {
    const [w, h] = spec.replace('r', '').split('x').map(Number)
    await check(w, h, spec.endsWith('r') ? 'reduce' : 'no-preference')
  }
} finally {
  await browser.close()
}
