import { expect, test } from '@playwright/test'

test('keyboard model fallback keeps the component guide available', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl2') return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/#showroom')
  const launch = page.getByRole('button', { name: 'Launch 3D viewer' })
  await launch.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('button', { name: 'Retry 3D viewer' }),
  ).toBeVisible()
  await page
    .getByRole('button', { name: 'Electronics housing', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Electronics housing' }),
  ).toBeVisible()
})

test('WebGL showroom exposes camera presets and inspectable pins', async ({
  page,
}) => {
  await page.goto('/#showroom')
  const supported = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  })
  test.skip(!supported, 'No WebGL 2 renderer available')
  await page.getByRole('button', { name: 'Launch 3D viewer' }).click()
  const pin = page.getByRole('button', { name: 'Inspect Lens', exact: true })
  await expect(pin).toBeVisible({ timeout: 20000 })
  await page.getByRole('combobox', { name: 'Camera view' }).selectOption('Rear')
  await page.getByRole('button', { name: 'Reset camera' }).click()
  await expect(page.getByRole('combobox', { name: 'Camera view' })).toHaveValue(
    'Three-quarter',
  )
  await page.getByRole('button', { name: 'Show hotspots' }).click()
  await expect(pin).toBeHidden()
  await page.getByRole('button', { name: 'Auto rotate' }).click()
  await expect(
    page.getByRole('button', { name: 'Auto rotate' }),
  ).toHaveAttribute('aria-pressed', 'true')
})
