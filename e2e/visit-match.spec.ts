import { expect, test, type Page } from '@playwright/test'
import { goToStep, ready, setUpVisit, walker } from './visit'

const match = (page: Page) => page.getByTestId('match')
const hint = (page: Page) => page.getByTestId('match-hint')

async function play(page: Page) {
  await page.getByTestId('play').click()
  await expect(match(page)).toBeVisible({ timeout: 15_000 })
}

/** Stands just off the spot, looking level. */
const arrive = (page: Page) => page.evaluate(() => window.__TM__!.player!.teleport(-1.2, 29, -0.04))

/** Pulls the scene down until the view is high enough. */
async function lookUp(page: Page) {
  const { width, height } = page.viewportSize()!
  const [x, y] = [width * 0.6, height * 0.5]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 15, { steps: 3 })
  await page.mouse.up()
}

test.describe('the photograph match on a desktop', () => {
  test.describe.configure({ timeout: 90_000 })
  setUpVisit()

  test('walks to the spot with the keys, and says so', async ({ page }) => {
    await play(page)
    await expect(hint(page)).toContainText('Far off.')
    await page.getByTestId('match-here').click()
    await expect(hint(page)).toContainText('Not yet.')
    await expect(match(page)).toHaveAttribute('data-state', 'far')
    await page.getByTestId('match-here').evaluate((button) => button.blur())

    const start = await walker(page)
    const keys: Record<string, string> = { left: 'a', right: 'd', back: 's', forward: 'w' }
    for (let turn = 0; turn < 60 && (await match(page).getAttribute('data-state')) === 'far'; turn++) {
      const said = (await hint(page).textContent())!
      const key = keys[/Walk (\w+)/.exec(said)?.[1] ?? 'back']!
      await page.keyboard.down(key)
      await page.waitForTimeout(400)
      await page.keyboard.up(key)
      await page.waitForTimeout(150)
    }
    await expect(match(page)).toHaveAttribute('data-state', 'close')
    expect((await walker(page)).z).toBeGreaterThan(start.z + 4)
  })

  test('settles the photograph over the model, then asks what the model left out', async ({ page }) => {
    await play(page)
    await arrive(page)
    await expect(hint(page)).toContainText('Look a little up')
    await lookUp(page)
    await expect(match(page)).toHaveAttribute('data-state', 'here')
    await page.keyboard.press('Enter')
    await expect(match(page)).toHaveAttribute('data-state', 'found')
    await page.keyboard.press('Escape')
    await expect(match(page)).toHaveAttribute('data-state', 'found')

    const photo = page.getByTestId('match-photo')
    await expect(photo).toHaveCSS('opacity', '1')
    await expect(page.locator('.print figcaption')).toContainText('CC BY-SA')
    await page.waitForTimeout(1600)
    const box = (await photo.boundingBox())!
    await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.68)
    await expect(page.getByTestId('match-reply')).toContainText('Not one we have noted')
    await page.mouse.click(box.x + box.width * 0.597, box.y + box.height * 0.055)
    await expect(page.getByTestId('match-reply')).toContainText('The figure on the roofline')
    await expect(page.getByTestId('match-count')).toContainText('1 of the 5')
    for (let count = 2; count <= 5; count++) {
      await page.getByTestId('match-help').click()
      await expect(page.getByTestId('match-count')).toContainText(`${count} of the 5`)
    }
    await expect(page.getByTestId('match-help')).toHaveCount(0)

    await page.getByTestId('match-compare').click()
    await expect(photo).toHaveCSS('opacity', '0')
    await page.getByTestId('match-done').click()
    await expect(page.getByTestId('changed')).toBeVisible()
    await page.getByTestId('changed-leave').click()
    await expect(page.getByTestId('step-country')).toBeVisible()
    await goToStep(page, 'world')
    await expect(page.getByTestId('marker-front')).toBeVisible()
  })

  test('can be skipped, and is offered again beside a saved visit', async ({ page }) => {
    await play(page)
    await page.getByTestId('match-leave').click()
    await expect(page.getByTestId('step-country')).toBeVisible()
    await page.reload()
    await ready(page)
    await expect(page.getByTestId('begin')).toHaveText('Go on where you left off')
    await expect(page.getByTestId('play')).toHaveText('Match the photograph')
  })
})

test.describe('the photograph match on a phone', () => {
  test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true })
  test.describe.configure({ timeout: 90_000 })
  setUpVisit()

  test('keeps the words, the photograph and the stick clear of each other', async ({ page }) => {
    const words = async (selector: string) => (await page.locator(selector).boundingBox())!
    const [title, blurb] = [await words('.opening h1'), await words('.opening > p:not(.tag)')]
    expect(blurb.y - (title.y + title.height)).toBeGreaterThan(80)

    await page.getByTestId('play').tap()
    await expect(match(page)).toBeVisible({ timeout: 15_000 })
    const photo = (await page.getByTestId('match-photo').boundingBox())!
    const stick = (await page.getByTestId('stick').boundingBox())!
    expect(stick.y).toBeGreaterThan(photo.y + photo.height)
    for (const id of ['match-here', 'match-fade', 'match-leave']) {
      const button = (await page.getByTestId(id).boundingBox())!
      expect(button.height, id).toBeGreaterThanOrEqual(44)
      expect(button.x, id).toBeGreaterThan(stick.x + stick.width)
      expect(button.x + button.width, id).toBeLessThanOrEqual(390)
      expect(button.y + button.height, id).toBeLessThanOrEqual(664)
    }

    const touch = await page.context().newCDPSession(page)
    const [x, y] = [stick.x + stick.width / 2, stick.y + stick.height / 2]
    const start = await walker(page)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + 45 }] })
    await page.waitForTimeout(900)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    expect((await walker(page)).z).toBeGreaterThan(start.z + 0.5)
  })

  test('takes a fingertip on the photograph', async ({ page }) => {
    await play(page)
    await arrive(page)
    await lookUp(page)
    await expect(match(page)).toHaveAttribute('data-state', 'here')
    await page.getByTestId('match-here').tap()
    await page.waitForTimeout(1800)
    const box = (await page.getByTestId('match-photo').boundingBox())!
    await page.touchscreen.tap(box.x + box.width * 0.25, box.y + box.height * 0.48)
    await expect(page.getByTestId('match-reply')).toContainText('The words on the sign')
    const done = (await page.getByTestId('match-done').boundingBox())!
    expect(done.y + done.height).toBeLessThanOrEqual(664)
  })
})
