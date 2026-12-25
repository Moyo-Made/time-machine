import { expect, test } from '@playwright/test'
import { SOURCES } from '../src/content/sources'

test('the whole story can be read without 3D', async ({ page }) => {
  await page.goto('/?read')
  await expect(page.getByTestId('reading')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'The cleared plot' })).toBeVisible()
  for (const { id } of SOURCES) await expect(page.locator(`[id="source-${id}"]`), id).toHaveCount(1)
  // Every citation on the page leads somewhere on it.
  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')].filter((link) => !document.getElementById(link.getAttribute('href')!.slice(1))).length,
  )
  expect(broken).toBe(0)
  await expect(page.locator('.still figcaption').first()).toContainText('not a photograph')
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight * 2)).toBe(true)
})

test('a browser that cannot draw the model gets the story as a page', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await expect(page.getByTestId('reading')).toContainText('cannot draw the 3D model')
})
