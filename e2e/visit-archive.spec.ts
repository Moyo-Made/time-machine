import { expect, test, type Page } from '@playwright/test'
import { goToStep, setUpVisit } from './visit'

const PICTURES = ['C-12', 'C-13', 'C-10', 'C-11', 'C-05', 'C-06', 'C-01', 'C-02', 'M-1913']
const LINED_UP = ['C-12', 'C-13', 'C-01']

const naturalWidth = (page: Page, selector: string) =>
  page.locator(selector).evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))

/** Only the model, with the photograph faded right out, once the camera has stopped. */
async function modelBehind(page: Page) {
  await page.getByRole('slider', { name: /photograph shows/ }).fill('0')
  await page.waitForTimeout(1500)
  const frame = (await page.locator('.line-up-frame').boundingBox())!
  return page.screenshot({ clip: { x: frame.x + 8, y: frame.y + 8, width: frame.width - 16, height: frame.height - 16 } })
}

for (const [screen, use] of [
  ['desktop', { viewport: { width: 1280, height: 720 } }],
  ['phone', { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }],
] as const) {
  test.describe(`the archive pictures on a ${screen}`, () => {
    test.use({ ...use, contextOptions: { reducedMotion: 'reduce' } })
    test.describe.configure({ timeout: 120_000 })
    setUpVisit()

    test('lays the plan on the table', async ({ page }) => {
      await page.getByTestId('begin').click()
      await goToStep(page, 'plan')
      await page.waitForFunction(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('M-1913.jpg') && (entry as PerformanceResourceTiming).responseEnd > 0))
      await expect(page.getByText('Find the ringed word on the plan.')).toBeVisible()
      await page.waitForTimeout(1000)
      await page.screenshot({ path: `test-results/archive-${screen}-plan.png` })
    })

    test('shows every picture whole and credited', async ({ page }) => {
      await page.getByTestId('begin').click()
      await goToStep(page, 'records')
      for (const id of PICTURES) {
        await page.getByTestId(`open-${id}`).click()
        const image = page.locator('.mount img')
        await image.scrollIntoViewIfNeeded()
        expect(await naturalWidth(page, '.mount img'), id).toBe(Number(await image.getAttribute('width')))
        const shape = await image.evaluate((element: HTMLImageElement) => element.clientWidth / element.clientHeight - element.naturalWidth / element.naturalHeight)
        expect(Math.abs(shape), `${id} is not stretched`).toBeLessThan(0.02)
        await expect(page.locator('.mount figcaption')).toContainText(id === 'M-1913' ? 'public domain' : 'CC BY')
        await expect(page.getByTestId('line-up')).toHaveCount(LINED_UP.includes(id) ? 1 : 0)
        if (id === 'C-12') await page.screenshot({ path: `test-results/archive-${screen}-sheet.png` })
        await page.getByTestId('close').click()
      }
    })

    test('lines three photographs up with the model', async ({ page }) => {
      await page.getByTestId('begin').click()
      await goToStep(page, 'records')
      for (const id of LINED_UP) {
        await page.getByTestId(`open-${id}`).click()
        await page.getByTestId('line-up').click()
        await page.waitForTimeout(1500)
        await page.screenshot({ path: `test-results/archive-${screen}-${id}.png` })
        const frame = (await page.locator('.line-up-frame').boundingBox())!
        const bar = (await page.locator('.line-up-bar').boundingBox())!
        expect(frame.x).toBeGreaterThanOrEqual(0)
        expect(frame.x + frame.width).toBeLessThanOrEqual(use.viewport.width)
        expect(frame.y + frame.height, `${id} is clear of the controls`).toBeLessThanOrEqual(bar.y)
        expect((await modelBehind(page)).length, 'the model is behind it').toBeGreaterThan(20_000)
        await page.screenshot({ path: `test-results/archive-${screen}-${id}-model.png` })
        await page.getByTestId('lined-up').getByRole('button', { name: 'Back' }).click()
        await expect(page.getByTestId(`source-${id}`)).toBeVisible()
        await page.getByTestId('close').click()
      }
    })

    test('puts the standing building behind a photograph, whichever day was showing', async ({ page }) => {
      await page.getByTestId('begin').click()
      await goToStep(page, 'records')
      const behind: Buffer[] = []
      for (const edge of ['100', '0']) {
        await page.getByTestId('edge-slider').fill(edge)
        await page.getByTestId('open-C-12').click()
        await page.getByTestId('line-up').click()
        behind.push(await modelBehind(page))
        await page.getByTestId('lined-up').getByRole('button', { name: 'Back' }).click()
        await page.getByTestId('close').click()
        await expect(page.getByTestId('edge-slider')).toHaveValue(edge)
      }
      expect(behind[0]!.equals(behind[1]!)).toBe(true)
    })
  })
}
