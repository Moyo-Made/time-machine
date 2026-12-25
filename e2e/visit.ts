import { expect, test, type Page } from '@playwright/test'
import type {} from '../src/debug'

/** Opens the visitor's version and fails a test in which the page logged an error or the walker entered a wall. */
export function setUpVisit(address = '/') {
  let problems: string[]
  test.beforeEach(async ({ page }) => {
    problems = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    await page.goto(address)
    await ready(page)
  })
  test.afterEach(async ({ page }) => {
    expect(problems, 'page errors and console errors').toEqual([])
    expect(await page.evaluate(() => window.__TM__?.violations ?? 0), 'frames inside a solid').toBe(0)
  })
}

export const ready = (page: Page) => expect(page.getByTestId('visit')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 })

export async function goToStep(page: Page, step: string) {
  for (let turn = 0; turn < 8; turn++) {
    if (await page.getByTestId(`step-${step}`).isVisible()) return
    await page.getByTestId('next').click()
  }
  await expect(page.getByTestId(`step-${step}`)).toBeVisible()
}

export const onStreet = (page: Page) => page.waitForFunction(() => window.__TM__!.store.getState().engaged, undefined, { timeout: 15_000 })

export const walker = (page: Page) =>
  page.evaluate(() => ({ era: window.__TM__!.store.getState().era, ...window.__TM__!.player!.getState() }))
