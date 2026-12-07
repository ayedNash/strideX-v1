import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('desktop navigation, controls and assets', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/')
  for (const link of await page.locator('.nav a[href^="#"],.actions a[href^="#"],.nav-cta').all()) {
    const href = await link.getAttribute('href')
    await link.click()
    await expect(page.locator(href!)).toBeVisible()
    expect(new URL(page.url()).hash).toBe(href)
  }
  await page.getByRole('button', { name: 'Cycling', exact: true }).click()
  await page.getByLabel('Target speed').selectOption('30')
  await page.getByRole('button', { name: 'Start simulation' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Behind target' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Pause simulation' }).click()
  await page.getByRole('button', { name: 'Reset simulation' }).click()
  await page.getByRole('switch', { name: 'Show HUD' }).click()
  await expect(page.getByRole('switch')).not.toBeChecked()
  await page.getByRole('button', { name: 'Running', exact: true }).click()
  const question = page.getByText('Can customers purchase StrideX?')
  await question.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByText('There is no ordering', { exact: false }),
  ).toBeVisible()
  expect(errors).toEqual([])
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
  }
})

test('pitch loads on demand and links to the companion demo', async ({ page }) => {
  const mediaRequests: string[] = []
  page.on('request', (request) => {
    if (/\/pitch\/stridex\.(mp4|webm)$/.test(request.url())) mediaRequests.push(request.url())
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Watch pitch' }).click()
  const pitch = page.getByRole('region', { name: 'Watch the StrideX pitch' })
  await expect(pitch).toBeVisible()
  await expect(pitch.locator('video')).toHaveCount(0)
  expect(mediaRequests).toHaveLength(0)

  await pitch.getByRole('button', { name: /Play pitch/ }).press('Enter')
  const video = pitch.locator('video')
  await expect(video).toHaveAttribute('controls', '')
  await expect(video.locator('track[kind="captions"]')).toHaveAttribute('srclang', 'en')
  await expect.poll(
    () => video.evaluate((element: HTMLVideoElement) => element.readyState),
    { timeout: 15000 },
  ).toBeGreaterThanOrEqual(1)
  await expect(pitch.getByRole('link', { name: 'Try the Virtual Pacer' })).toHaveAttribute('href', '#pacer')
  await pitch.getByRole('link', { name: 'Open the App Demo' }).click()
  await expect(page).toHaveURL(/\/app\/$/)
})
test('automated accessibility scan', async ({ page, browserName }) => {
  test.skip(
    browserName === 'firefox',
    'Firefox content process crashes during axe analysis on this Windows host',
  )
  await page.goto('/')
  await page.getByRole('switch', { name: 'Show HUD' }).waitFor()
  const a11y = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(
    a11y.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([])
})
test('responsive layouts, mobile navigation and fallback', async ({
  page,
  browserName,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      return type.includes('webgl')
        ? null
        : Reflect.apply(original, this, [type, ...args])
    } as typeof original
  })
  await page.goto('/')
  for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    if (browserName === 'chromium' && [390, 1440].includes(width)) {
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: 'docs/screenshots/hero-' + width + '.png' })
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Technology' })
    .click()
  await expect(
    page.getByRole('button', { name: 'Open navigation' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Launch 3D viewer' }).click()
  await expect(
    page.getByRole('button', { name: 'Retry 3D viewer' }),
  ).toBeVisible()
})

