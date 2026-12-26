import { expect, test, type Page } from '@playwright/test'
import { ready, setUpVisit } from './visit'

const KEY = 'time-machine.visit.ilojo-bar'
const sorting = { figure: 'same', umbrellas: 'changed', tape: 'hidden', pane: 'same', door: 'hidden', banners: 'same' }

/** Comes back as someone who has made the match and nothing more. */
async function comeBack(page: Page, casework: object = {}) {
  await page.evaluate(([name, value]) => localStorage.setItem(name!, value!), [KEY, JSON.stringify({ version: 1, clues: ['stood'], ...casework })])
  await page.reload()
  await ready(page)
  await page.getByTestId('play').click()
}

async function sort(page: Page, answers: Record<string, string>) {
  for (const [id, answer] of Object.entries(answers)) {
    await page.getByTestId(`finding-${id}`).click()
    await page.getByTestId(`place-${answer}`).click()
  }
}

async function write(page: Page, page1: Record<string, string>) {
  for (const [id, value] of Object.entries(page1)) await page.getByTestId(id).selectOption(value)
}

test.describe('the case on a desktop', () => {
  test.describe.configure({ timeout: 90_000 })
  setUpVisit()

  test('is sorted, written up as a group, and kept', async ({ page }) => {
    await comeBack(page)
    await expect(page.getByTestId('changed')).toBeVisible()
    await expect(page.getByTestId('check-sorting')).toBeDisabled()

    await page.getByTestId('open-file').click()
    await expect(page.getByTestId('clue-stood')).toBeVisible()
    await expect(page.getByTestId('page')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('file')).toHaveCount(0)
    await expect(page.getByTestId('open-file')).toBeFocused()

    await sort(page, { ...sorting, tape: 'changed' })
    await page.getByTestId('check-sorting').click()
    await expect(page.getByTestId('sorting-reply')).toContainText('Not all of these hold up')
    await expect(page.getByTestId('sorting-reply')).not.toContainText('tape')
    await page.getByTestId('check-sorting').click()
    await expect(page.getByTestId('sorting-reply')).toContainText('tape')
    await sort(page, { tape: 'hidden' })
    await page.getByTestId('check-sorting').click()
    await expect(page.getByTestId('sorted')).toBeVisible()

    await page.getByTestId('write-up').click()
    await page.getByTestId('clue-tape').getByRole('button').first().click()
    await expect(page.getByTestId('evidence-C-10').locator('figcaption')).toContainText('CC BY-SA')
    await write(page, {
      'says-standing': 'stood', 'why-standing': 'stood',
      'says-market': 'came', 'why-market': 'umbrellas',
      'says-tape': 'down', 'why-tape': 'tape',
    })
    await page.getByTestId('check-page').click()
    await expect(page.getByTestId('page-reply')).toContainText('does not hold up yet')
    await write(page, { 'says-tape': 'unknown' })
    await page.getByTestId('check-page').click()
    await expect(page.getByTestId('stamp')).toBeVisible()

    await page.reload()
    await ready(page)
    await expect(page.getByTestId('play')).toHaveText('Open the case file')
    await page.getByTestId('play').click()
    await expect(page.getByTestId('stamp')).toBeVisible()
    await page.getByTestId('file-story').click()
    await expect(page.getByTestId('step-country')).toBeVisible()
    await page.keyboard.press('c')
    await expect(page.getByTestId('file')).toBeVisible()
  })

  test('looks closer at a photograph, and shows it whole again', async ({ page }) => {
    await comeBack(page)
    const sheet = page.getByTestId('look-C-10')
    await expect(sheet).toHaveAttribute('data-scale', '1.0')
    await sheet.click()
    await expect(sheet).toHaveAttribute('data-scale', '3.0')
    await page.getByRole('button', { name: 'See it whole' }).click()
    await expect(sheet).toHaveAttribute('data-scale', '1.0')
    await page.getByTestId('where').click()
    await expect(page.getByTestId('look-C-11').locator('i')).toBeVisible()
    await expect(page.getByTestId('look-C-12').locator('i')).toBeVisible()
  })
})

test.describe('the case on a phone', () => {
  test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true })
  test.describe.configure({ timeout: 90_000 })
  setUpVisit()

  test('keeps both photographs and the answers on one screen', async ({ page }) => {
    await comeBack(page)
    for (const id of ['look-C-10', 'look-C-12', 'place-changed', 'place-same', 'place-hidden']) {
      const box = (await page.getByTestId(id).boundingBox())!
      expect(box.x, id).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, id).toBeLessThanOrEqual(390)
      expect(box.y + box.height, id).toBeLessThanOrEqual(664)
      if (id.startsWith('place')) expect(box.height, id).toBeGreaterThanOrEqual(44)
    }
    await sort(page, sorting)
    await page.getByTestId('check-sorting').tap()
    await page.getByTestId('write-up').tap()
    const file = page.getByTestId('file')
    expect(await file.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
    await page.getByTestId('close-file').tap()
    await page.getByRole('button', { name: 'Skip to the story' }).tap()
    const help = (await page.getByTestId('open-help').boundingBox())!
    expect(help.x + help.width).toBeLessThanOrEqual(390)
  })
})
