import { expect, test, type Page } from '@playwright/test'
import { goToStep, onStreet, ready, setUpVisit } from './visit'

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
    await expect(page.getByTestId('page-first')).toHaveCount(0)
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
    await expect(page.getByTestId('stamp-first')).toBeVisible()

    await page.reload()
    await ready(page)
    await expect(page.getByTestId('play')).toHaveText('Go on with the case')
    await page.getByTestId('play').click()
    await expect(page.getByTestId('age')).toBeVisible()
    await page.getByTestId('open-file').click()
    await expect(page.getByTestId('stamp-first')).toBeVisible()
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

const first = {
  clues: ['stood', 'figure', 'umbrellas', 'tape', 'pane', 'door', 'banners'],
  filled: { standing: 'stood', 'standing.why': 'stood', market: 'came', 'market.why': 'umbrellas', tape: 'unknown', 'tape.why': 'tape' },
  closed: ['first'],
}
const second = {
  clues: [...first.clues, 'interview', 'book', 'unsaid', 'deeds'],
  filled: { ...first.filled, made: 'between', 'made.why': 'deeds', rests: 'nothing', 'rests.why': 'book', joining: 'unknown', 'joining.why': 'deeds' },
  closed: ['first', 'second'],
}
const third = {
  clues: [...second.clues, 'gone', 'day', 'fence', 'board'],
  filled: { ...second.filled, down: 'came', 'down.why': 'gone', date: 'told', 'date.why': 'day', who: 'unknown', 'who.why': 'board' },
  closed: ['first', 'second', 'third'],
}
const mark = (page: Page, id: string, answer: string) => page.getByTestId(`mark-${id}-${answer}`).click()

async function follow(page: Page, trail: string) {
  const more = page.getByTestId(`follow-${trail}`)
  while (await more.isVisible()) await more.click()
}

test.describe('how old it was, and the seven weeks', () => {
  test.describe.configure({ timeout: 90_000 })
  setUpVisit()

  test('follows three dates to their ends, and narrows the age from the papers', async ({ page }) => {
    await comeBack(page, first)
    await expect(page.getByTestId('mark-d1846-word')).toHaveCount(0)
    for (const trail of ['d1846', 'd1855', 'd1880']) await follow(page, trail)
    await mark(page, 'd1846', 'word')
    await mark(page, 'd1855', 'papers')
    await mark(page, 'd1880', 'nothing')
    await page.getByTestId('check-trails').click()
    await expect(page.getByTestId('trails-reply')).toContainText('Not all of these hold up')
    await mark(page, 'd1855', 'nothing')
    await page.getByTestId('check-trails').click()

    for (const paper of ['p1890', 'p1895', 'p1897']) await mark(page, paper, 'apart')
    await mark(page, 'p1903', 'one')
    await mark(page, 'p1914', 'one')
    await expect(page.getByTestId('band')).toHaveText('1897 to 1903')
    await page.getByTestId('check-papers').click()
    await expect(page.getByTestId('papers-reply')).toContainText('Owning all the ground is one thing')
    await mark(page, 'p1903', 'apart')
    await expect(page.getByTestId('band')).toHaveText('1903 to 1914')
    await page.getByTestId('check-papers').click()
    await page.getByTestId('write-up').click()

    await expect(page.getByTestId('page-second')).toBeInViewport()
    await page.getByTestId('clue-book').getByRole('button').click()
    await expect(page.getByTestId('evidence-T-thesis')).toContainText('in copyright')
    await write(page, { 'says-made': 'between', 'why-made': 'deeds', 'says-rests': 'nothing', 'why-rests': 'book', 'says-joining': 'unknown', 'why-joining': 'deeds' })
    await page.getByTestId('check-page').click()
    await expect(page.getByTestId('stamp-second')).toBeVisible()
    await expect(page.getByTestId('file-look')).toHaveText('Seven weeks')
  })

  test('finds what is on the model on both days, and says what the records prove', async ({ page }) => {
    await comeBack(page, second)
    await expect(page.getByTestId('weeks')).toBeVisible()
    await expect(page.getByTestId('find-rubble')).toHaveCount(0)
    await page.getByTestId('find-front').click()
    await mark(page, 'q-stood', 'shown')
    await page.getByTestId('weeks').getByRole('heading', { name: 'Seven weeks' }).focus()
    await page.keyboard.press('t')
    await expect(page.getByTestId('find-front')).toHaveCount(0)
    await page.getByTestId('find-rubble').click()
    await mark(page, 'q-gone', 'shown')
    await mark(page, 'q-day', 'shown')
    await page.getByTestId('show-one').click()
    await mark(page, 'q-fence', 'told')
    await expect(page.getByTestId('check-weeks')).toBeDisabled()
    await page.getByTestId('find-signboard').click()
    await mark(page, 'q-who', 'unknown')
    await page.getByTestId('check-weeks').click()
    await expect(page.getByTestId('weeks-reply')).toContainText('11 September')
    await page.getByTestId('find-rubble').click()
    await mark(page, 'q-day', 'told')
    await page.getByTestId('check-weeks').click()
    await expect(page.getByTestId('weeks-done')).toBeVisible()

    await page.getByTestId('write-up').click()
    await write(page, { 'says-down': 'came', 'why-down': 'gone', 'says-date': 'told', 'why-date': 'day', 'says-who': 'unknown', 'why-who': 'board' })
    await page.getByTestId('check-page').click()
    await expect(page.getByTestId('stamp-third')).toBeVisible()
    await page.getByTestId('file-story').click()
    await expect(page.getByTestId('step-country')).toBeVisible()

    await page.reload()
    await ready(page)
    await expect(page.getByTestId('play')).toHaveText('Go on with the case')
  })

  test('closes the case in two steps, and keeps the statement', async ({ page }) => {
    await comeBack(page, third)
    await expect(page.getByTestId('close-case')).toBeVisible()
    for (const date of ['y1855', 'july', 'august', 'september', 'eleventh']) await page.getByTestId(`date-${date}`).click()
    await page.getByTestId('check-dates').click()
    await expect(page.getByTestId('closing-reply')).toContainText('its age')
    await page.getByTestId('blank-c-made').click()
    await page.getByTestId('date-between').click()
    // One date cannot be in two places.
    await page.getByTestId('blank-c-down').click()
    await page.getByTestId('date-eleventh').click()
    await expect(page.getByTestId('blank-c-gone')).toHaveText('when?')
    await expect(page.getByTestId('check-dates')).toBeDisabled()
    await page.getByTestId('date-september').click()
    await page.getByTestId('check-dates').click()

    const stamps = { made: 'told', tape: 'shown', market: 'shown', still: 'unknown', down: 'told', gone: 'shown', who: 'told' }
    for (const [line, stamp] of Object.entries(stamps)) await page.getByTestId(`seal-c-${line}-${stamp}`).click()
    await page.getByTestId('check-case').click()
    await expect(page.getByTestId('closing-reply')).toContainText('signboard')
    await page.getByTestId('seal-c-who-unknown').click()
    await page.getByTestId('check-case').click()
    await expect(page.getByTestId('statement').getByText('Not known', { exact: true })).toHaveCount(2)
    await page.locator('#close-note').fill('The sound of the market.')

    await page.reload()
    await ready(page)
    await expect(page.getByTestId('play')).toHaveText('Open the case file')
    await page.getByTestId('play').click()
    await page.getByTestId('file-look').click()
    await expect(page.locator('#close-note')).toHaveValue('The sound of the market.')
    await page.getByTestId('close-story').click()
    await expect(page.getByTestId('step-country')).toBeVisible()
  })

  test('can be played from the street, and left for the story', async ({ page }) => {
    await comeBack(page, second)
    await page.getByTestId('weeks-leave').click()
    await goToStep(page, 'world')
    await page.getByTestId('go-down').click()
    await onStreet(page)
    await page.keyboard.press('c')
    await page.getByTestId('file-look').click()
    await expect(page.getByTestId('find-front')).toBeVisible()
    await page.getByTestId('weeks-leave').click()
    await expect(page.getByTestId('step-world')).toBeVisible()
    await expect(page.getByTestId('marker-front')).toBeVisible()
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

  test('keeps the model painted behind the words of the seven weeks', async ({ page }) => {
    await comeBack(page, second)
    await page.getByTestId('find-front').tap()
    await expect(page.getByTestId('card-front')).toBeVisible()
    await page.waitForTimeout(1500)
    const top = { x: 0, y: 60, width: 390, height: 200 }
    const painted = await page.screenshot({ clip: top })
    await page.locator('canvas').evaluate((canvas) => (canvas.style.visibility = 'hidden'))
    const bare = await page.screenshot({ clip: top })
    expect(painted.length).toBeGreaterThan(bare.length * 2)

    await page.getByTestId('show-one').tap()
    const found = (await page.getByTestId('find-rubble').boundingBox())!
    expect(found.width).toBeGreaterThanOrEqual(44)
    const column = page.getByTestId('weeks')
    expect(await column.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
  })

  test('closes the case with a thumb', async ({ page }) => {
    await comeBack(page, third)
    for (const date of ['between', 'july', 'august', 'eleventh', 'september']) {
      expect((await page.getByTestId(`date-${date}`).boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await page.getByTestId(`date-${date}`).tap()
    }
    await page.getByTestId('check-dates').tap()
    const stamp = page.getByTestId('seal-c-made-told')
    expect((await stamp.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const sheet = page.getByTestId('close-case')
    expect(await sheet.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
  })
})
