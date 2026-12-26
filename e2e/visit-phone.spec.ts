import { expect, test } from '@playwright/test'
import { goToStep, onStreet, setUpVisit, walker } from './visit'

test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true })
setUpVisit()

test('can be finished at the table with one finger', async ({ page }) => {
  await page.getByTestId('begin').tap()
  for (const step of ['country', 'plan', 'world', 'arches', 'records', 'change', 'weigh']) {
    await goToStep(page, step)
    const wide = await page.evaluate(() => {
      const column = document.querySelector('.column')!
      return Math.max(document.documentElement.scrollWidth - innerWidth, column.scrollWidth - column.clientWidth)
    })
    expect(wide, `${step} does not scroll sideways`).toBeLessThanOrEqual(0)
  }
  for (const claim of ['cleared', 'joined', 'responsible']) await page.getByTestId(`claim-${claim}`).getByText('It is not known').tap()
  await expect(page.getByTestId('ending')).toBeVisible()
})

test('keeps the model in view above the words', async ({ page }) => {
  await page.getByTestId('begin').tap()
  await goToStep(page, 'world')
  await page.waitForTimeout(2500)
  const picture = await page.screenshot({ clip: { x: 60, y: 90, width: 270, height: 150 } })
  // A blank patch compresses to almost nothing.
  expect(picture.length).toBeGreaterThan(20_000)
  const marker = (await page.getByTestId('marker-front').boundingBox())!
  const column = (await page.getByTestId('column').boundingBox())!
  expect(marker.y + marker.height).toBeLessThan(column.y)
})

test('has buttons a thumb can hit', async ({ page }) => {
  await page.getByTestId('begin').tap()
  await goToStep(page, 'world')
  for (const button of [page.getByTestId('next'), page.getByTestId('go-down'), page.getByTestId('marker-front'), page.getByTestId('open-record')]) {
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }
})

test('walks with the stick and crosses with a button', async ({ page }) => {
  await page.getByTestId('begin').tap()
  await goToStep(page, 'world')
  await page.getByTestId('go-down').tap()
  await onStreet(page)
  const start = await walker(page)
  const stick = (await page.getByTestId('stick').boundingBox())!
  const [x, y] = [stick.x + stick.width / 2, stick.y + stick.height / 2]
  const touch = await page.context().newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 45 }] })
  await page.waitForTimeout(900)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(300)
  const stopped = await walker(page)
  expect(start.z - stopped.z).toBeGreaterThan(0.5)
  await page.waitForTimeout(400)
  expect((await walker(page)).z).toBeCloseTo(stopped.z)

  await page.getByTestId('cross').tap()
  await expect(page.getByTestId('today')).toHaveText('18 September 2016')
})
