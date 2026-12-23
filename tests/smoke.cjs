// Run with node tests/smoke.cjs after installing playwright-core.
const assert = require('node:assert/strict')
const { statSync } = require('node:fs')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

const site = pathToFileURL(resolve(__dirname, '../index.html'))
const executablePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const titles = ['ReviewLens', 'Crop Price Prediction', 'ContentNova', 'ResearchPilot']
const slugs = ['reviewlens', 'crop-prices', 'contentnova', 'researchpilot']

async function check(browser, width, height) {
  const mobile = width <= 760
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => {
    // Chrome can cancel pending favicon requests during history navigation.
    // Decode the icon separately below, and still fail on missing files.
    const reason = request.failure()?.errorText
    if (request.url() === new URL('assets/mark.svg', site).href && reason === 'net::ERR_ABORTED') return
    errors.push(request.url() + ' ' + reason)
  })
  await page.route(/^https?:/, route => route.abort())
  await page.goto(site.href)
  await page.evaluate(async () => {
    const icon = new Image()
    icon.src = document.querySelector('link[rel="icon"]').href
    await icon.decode()
  })
  await page.evaluate(() => document.fonts.ready)
  assert.ok(await page.evaluate(() => Array.from(document.fonts).every(font => font.status === 'loaded')))

  const checkWidth = async () => {
    const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(contentWidth <= width, `Content ${contentWidth}px exceeds ${width}px viewport`)
  }
  await checkWidth()
  for (const id of ['home', 'projects', 'about', 'experience', 'contact']) {
    assert.equal(await page.locator('#' + id).count(), 1, 'Expected one #' + id)
  }
  assert.equal(await page.locator('#lab, a[href$="#lab"], script[src$="/lab.js"], script[src$="/crop-data.js"]').count(), 0)
  assert.equal(await page.locator('[data-filter="apps"]').count(), 0)
  const resume = await page.locator('a[href$=".pdf" i]').first().getAttribute('href')
  assert.ok(statSync(new URL(resume, site)).size > 0, 'Missing or empty résumé')
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => {
    image.loading = 'eager'
    return image.decode()
  })))
  for (const theme of ['night', 'dusk', 'day']) {
    await page.locator(`[data-scene="${theme}"]:visible`).first().click()
    await page.waitForFunction(value => document.documentElement.dataset.theme === value, theme)
    if (theme === 'night') {
      // Allow Chrome to finish its asynchronous favicon load before navigating.
      await page.waitForLoadState('networkidle')
      await page.reload()
    }
    assert.equal(await page.locator('[data-scene][aria-pressed=true]').getAttribute('data-scene'), theme)
  }
  assert.equal(await page.locator('#local-clock, #footer-clock').count(), 0)
  assert.equal((await page.locator('.local').innerText()).trim(), 'Ahmedabad, India')
  const sound = page.locator('#ambience')
  assert.equal(await sound.getAttribute('aria-pressed'), 'false')
  await sound.click()
  assert.equal(await sound.getAttribute('aria-pressed'), 'true')
  await sound.click()
  assert.equal(await sound.getAttribute('aria-pressed'), 'false')
  await page.locator('.featured-open').press('ArrowLeft')
  assert.equal(await page.locator('#feature-title').innerText(), titles.at(-1))
  await page.locator('.featured-open').press('ArrowRight')
  await page.locator('[data-step="1"]').click()
  await page.locator('.featured-open').click()
  const dialog = page.locator('dialog[open]')
  assert.equal(await dialog.locator('h2').innerText(), titles[1])
  await dialog.locator('button.close').click()
  await dialog.waitFor({ state: 'hidden' })
  await checkWidth()
  if (mobile) {
    await page.locator('.menu-toggle').press('Enter')
    await page.waitForSelector('header nav a:focus')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'false')
    await page.locator('.menu-toggle').click()
  }
  await page.locator('header nav a[href="#projects"]:visible').click()
  await page.waitForFunction(() => {
    const top = document.querySelector('#projects').getBoundingClientRect().top
    return top >= -1 && top < innerHeight / 2
  })
  const projects = page.locator('.project-open')
  const count = await projects.count()
  assert.equal(count, titles.length)
  for (const [index, slug] of slugs.entries()) {
    const image = await page.locator('.project .cover').nth(index).evaluate(element =>
      getComputedStyle(element, '::before').backgroundImage)
    assert.ok(image.includes('/assets/projects/' + slug + '.webp'), 'Missing cover for ' + slug)
    assert.ok(statSync(new URL('assets/projects/' + slug + '.webp', site)).size > 0)
  }
  for (const id of ['ml', 'ai', 'all']) {
    await page.locator('[data-filter=' + id + ']').click()
    assert.equal(await page.locator('.project:visible').count(), id === 'all' ? count : 2)
    await checkWidth()
  }
  for (let i = 0; i < count; i++) {
    await projects.nth(i).click()
    await dialog.waitFor({ state: 'visible' })
    assert.equal(await dialog.locator('h2').innerText(), titles[i])
    assert.equal(new URL(page.url()).hash, '#project/' + slugs[i])
    assert.ok(await dialog.locator('h3:visible').count() >= 2, 'Missing project explanation')
    assert.equal(await dialog.locator('a[href$="#lab"]').count(), 0)
    assert.ok(await dialog.locator('a').count() >= 1)
    await checkWidth()
    await dialog.locator('.next-project').click()
    await dialog.getByRole('heading', { level: 2, name: titles[(i + 1) % count], exact: true }).waitFor()
    assert.equal(new URL(page.url()).hash, '#project/' + slugs[(i + 1) % count])
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForURL(site.href + '#projects')
  }
  await page.locator('header .talk').click()
  const footer = page.locator('footer')
  await page.waitForFunction(() => document.querySelector('footer').getBoundingClientRect().top < innerHeight)
  for (const selector of [
    'a[href="mailto:parekhmeet033@gmail.com"]', '.copy',
    'a[href="tel:+917201902719"]', 'a[href="https://wa.me/917201902719"]', 'a[href="sms:+917201902719"]',
    'a[href="https://github.com/parekhmeet033"]',
    'a[href*="linkedin.com/in/meet-parekh-04817630b"]', 'a[href$=".pdf" i]',
  ]) {
    assert.ok(await footer.locator(selector).first().isVisible(), 'Missing footer control ' + selector)
  }
  assert.equal((await footer.innerText()).includes('72019'), false)
  assert.equal((await footer.locator('.office').innerText()).trim(), 'Ahmedabad, India')
  await footer.locator('.copy').click()
  await footer.locator('.copied').waitFor({ state: 'visible' })
  assert.match(await footer.locator('.copied').innerText(), /copied|selected/i)
  await footer.locator('.back').click()
  await page.waitForFunction(() => scrollY === 0)
  await checkWidth()
  // Follow a shared link with no project previously open in this document.
  await page.goto('about:blank')
  await page.goto(site.href + '#project/reviewlens', { waitUntil: 'networkidle' })
  assert.equal(await dialog.locator('h2').innerText(), titles[0])
  await dialog.locator('.close').click()
  await page.waitForURL(site.href + '#projects')
  await page.waitForFunction(() => document.activeElement.matches('.project-open'))
  await projects.first().click()
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  await page.goForward()
  assert.equal(await dialog.locator('h2').innerText(), titles[0])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(`Passed at ${width}×${height} with ${count} projects`)
}

async function main() {
  const browser = await chromium.launch({ executablePath, headless: true })
  try {
    await check(browser, 1440, 900)
    await check(browser, 768, 1024)
    await check(browser, 390, 844)
    await check(browser, 320, 600)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
