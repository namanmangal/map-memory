import type { Page } from '@playwright/test'
import { clickState, expect, findAsked, openApp, openTab, quiz, test } from './fixtures'

/**
 * Screenshot tests: each screen is compared with a saved picture of it (in e2e/screenshots/), so a
 * change to how something looks (layout, colors, spacing) fails here until it's checked and the
 * pictures are updated. Only run when asked (VISUAL=1); see playwright.config.ts and the README.
 *
 * Everything that would change between runs is fixed: the date and time (the daily challenge, History,
 * the timer), the "random" order of quiz questions, the time zone and the language.
 */
test.use({ timezoneId: 'America/New_York', locale: 'en-US' })

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-06-15T12:00:00-04:00'))
  // A seeded random number generator (mulberry32) in place of Math.random: the same questions every run.
  await page.addInitScript(() => {
    let seed = 1
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    // One named font instead of the system's (system-ui): in Playwright's Docker image, that's a font
    // drawn without bold, so bold text wouldn't show. Liberation Sans (shaped like Arial) has bold and
    // comes with the image.
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style')
      style.textContent = ":root:root { --sans: 'Liberation Sans', Arial, sans-serif; }"
      document.head.append(style)
    })
  })
})

/** Compares the whole page with its saved screenshot. Photos (blocked in tests) are covered over. */
async function looksRight(page: Page, name: string) {
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, mask: [page.locator('.photo-gallery')] })
}

/** Each screen: how to get there. */
const screens: Record<string, (page: Page) => Promise<void>> = {
  explore: async (page) => {
    await openApp(page)
  },
  'explore-state': async (page) => {
    await openApp(page)
    await clickState(page, '#panel-explore', '06')
    await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)
  },
  daily: async (page) => {
    await openApp(page)
    await openTab(page, 'Daily')
  },
  'find-wrong-answer': async (page) => {
    await openApp(page)
    await openTab(page, 'Find it')
    await page.locator('#panel-find .toolbar select').selectOption('Northeast')
    await page.locator('#panel-find button.start').click()
    const asked = await page.locator('#panel-find .ask strong').textContent()
    await clickState(page, '#panel-find', asked === 'New York' ? '42' : '36')
  },
  'find-summary': async (page) => {
    await openApp(page)
    await openTab(page, 'Find it')
    await page.locator('#panel-find .toolbar select').selectOption('Northeast')
    await page.locator('#panel-find button.start').click()
    for (let i = 0; i < 9; i++) await findAsked(page, '#panel-find')
    await expect(page.locator('#panel-find .summary')).toBeVisible()
  },
  history: async (page) => {
    await screens['find-summary'](page)
    await openTab(page, 'History')
    await page.locator('#panel-history tbody tr').first().click()
  },
  'name-choose': async (page) => {
    await openApp(page)
    await openTab(page, 'Name it')
    await quiz(page, 'name').getByRole('button', { name: 'Choose', exact: true }).click()
    await quiz(page, 'name').locator('button.start').click()
  },
  'shapes-choose': async (page) => {
    await openApp(page)
    await openTab(page, 'Shapes')
    await quiz(page, 'shapes').getByRole('button', { name: 'Choose', exact: true }).click()
    await quiz(page, 'shapes').locator('button.start').click()
  },
  'neighbors-answer-shown': async (page) => {
    await openApp(page)
    await openTab(page, 'Neighbors')
    await quiz(page, 'neighbors').locator('button.start').click()
    await quiz(page, 'neighbors').getByRole('button', { name: 'Show answer' }).click()
  },
  'capitals-type': async (page) => {
    await openApp(page)
    await openTab(page, 'Capitals')
    await quiz(page, 'capitals').locator('button.start').click()
  },
  canada: async (page) => {
    await openApp(page)
    await page.getByLabel('Map', { exact: true }).selectOption('canada')
    await expect(page.locator('#panel-explore path.place[data-place-id="ON"]')).toBeAttached()
  },
  'canada-province': async (page) => {
    await screens.canada(page)
    await clickState(page, '#panel-explore', 'NL')
    await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)
  },
  mexico: async (page) => {
    await openApp(page)
    await page.getByLabel('Map', { exact: true }).selectOption('mexico')
    await expect(page.locator('#panel-explore path.place[data-place-id="OAX"]')).toBeAttached()
  },
  'mexico-state': async (page) => {
    await screens.mexico(page)
    await clickState(page, '#panel-explore', 'YUC')
    await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)
  },
  india: async (page) => {
    await openApp(page)
    await page.getByLabel('Map', { exact: true }).selectOption('india')
    await expect(page.locator('#panel-explore path.place[data-place-id="KL"]')).toBeAttached()
  },
  'india-state': async (page) => {
    await screens.india(page)
    await clickState(page, '#panel-explore', 'RJ')
    await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)
  },
  'drag-name-picked': async (page) => {
    await openApp(page)
    await openTab(page, 'Drag & drop')
    await page.locator('#panel-drag button.start').click()
    await page.locator('#panel-drag .tray .chip').first().click()
  },
}

// Every screen in the light theme; the dark theme and a phone-sized window for a few, which between
// them use every color and the narrow layout.
const runs: { name: string; screens: string[]; use: Parameters<typeof test.use>[0] }[] = [
  { name: 'light', screens: Object.keys(screens), use: { colorScheme: 'light' } },
  { name: 'dark', screens: ['explore', 'find-summary', 'shapes-choose', 'neighbors-answer-shown', 'canada', 'mexico', 'india'], use: { colorScheme: 'dark' } },
  {
    name: 'phone',
    screens: ['explore', 'neighbors-answer-shown'],
    use: { colorScheme: 'light', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  },
]

for (const run of runs) {
  test.describe(run.name, () => {
    test.use(run.use)
    for (const screen of run.screens) {
      test(screen, async ({ page }) => {
        await screens[screen](page)
        await looksRight(page, `${run.name}-${screen}`)
      })
    }
  })
}
