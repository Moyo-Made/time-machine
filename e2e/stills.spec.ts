import { test } from '@playwright/test'
import { goToStep, ready } from './visit'

// Redraws the pictures of the model used by the version for reading. Not a
// test: run it with `npm run stills` after the model changes.
test.skip(!process.env.STILLS, 'run with npm run stills')
test.use({ viewport: { width: 1600, height: 1000 } })

test('takes the stills', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await ready(page)
  await page.getByTestId('begin').click()
  await goToStep(page, 'change')
  const slider = page.getByTestId('edge-slider')
  await page.addStyleTag({ content: '.visit > :not(:first-child) { opacity: 0 !important } .panel, .column { width: 0 !important; padding: 0 !important }' })
  for (const [name, edge] of [['both-days', '50'], ['first-day', '100'], ['second-day', '0']] as const) {
    await slider.fill(edge)
    await page.waitForTimeout(3000)
    await page.screenshot({ path: `src/stills/${name}.jpg`, type: 'jpeg', quality: 82 })
  }
})
