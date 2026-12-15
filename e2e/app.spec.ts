import { readFileSync } from 'node:fs'
import { clickState, expect, openApp, openTab, test } from './fixtures'

const placesOf = (map: string): { id: string; name: string; nameInSentence?: string }[] =>
  JSON.parse(readFileSync(new URL(`../src/datasets/${map}/places.json`, import.meta.url), 'utf8'))
const canada = placesOf('canada')
const mexico = placesOf('mexico')

test('every tab opens', async ({ page }) => {
  await openApp(page)
  const tabs = ['Explore', 'Daily', 'Find it', 'Name it', 'Shapes', 'Neighbors', 'Drag & drop', 'Capitals', 'History']
  await expect(page.getByRole('tab')).toHaveText(tabs)
  for (const tab of tabs) {
    await openTab(page, tab)
    await expect(page.getByRole('tab', { name: tab, exact: true })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel')).toBeVisible()
  }
  await expect(page.locator('#panel-history')).toContainText('No quizzes yet')
})

test("Explore shows a state's capital, facts and fun facts", async ({ page }) => {
  await openApp(page)
  await clickState(page, '#panel-explore', '06')
  const info = page.locator('#panel-explore .info')
  await expect(info.locator('h2')).toContainText('California')
  await expect(info).toContainText('Sacramento')
  await expect(info).toContainText('Golden State')

  const facts = page.locator('#panel-explore .fun-facts li')
  await expect(facts).toHaveCount(3)
  for (const link of await page.locator('#panel-explore .fun-facts a').all()) {
    await expect(link).toHaveAttribute('href', /^https:\/\/en\.wikipedia\.org\/wiki\//)
    await expect(link).toHaveAttribute('aria-label', /^Source: .+ \(Wikipedia\)$/)
  }
})

test("the browser's bar matches the page, in either theme", async ({ page }) => {
  await openApp(page)
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f6f5f1')
  await page.getByRole('button', { name: 'Dark theme' }).click()
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#161614')
})

test('Canada: switching maps, a province in Explore, a quiz question, and back to the US', async ({ page }) => {
  await openApp(page)
  await page.getByLabel('Map', { exact: true }).selectOption('canada')
  await expect(page.locator('#panel-explore path.place[data-place-id="ON"]')).toBeAttached()
  // Prince Edward Island, too small to click on the full map, has a box beside it (until zoomed in)
  await expect(page.locator('#panel-explore .callouts rect[data-place-id="PE"]')).toBeAttached()
  await clickState(page, '#panel-explore', 'ON')
  const info = page.locator('#panel-explore .info')
  await expect(info.locator('h2')).toContainText('Ontario')
  await expect(info).toContainText('Toronto')
  await expect(info).toContainText('White trillium')
  await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)

  // Find it asks about the 13 provinces and territories: answering all of them means the Northwest
  // Territories comes up every run, named as it reads in a sentence ("the Northwest Territories")
  await openTab(page, 'Find it')
  await page.locator('#panel-find button.start').click()
  await expect(page.locator('#panel-find .prompt .muted')).toHaveText('1 of 13')
  const ids: Record<string, string> = Object.fromEntries(canada.map((p) => [p.nameInSentence ?? p.name, p.id]))
  for (let i = 0; i < 13; i++) {
    const asked = (await page.locator('#panel-find .ask strong').textContent())!
    expect(ids[asked], `a place named "${asked}"`).toBeDefined()
    await clickState(page, '#panel-find', ids[asked])
  }
  await expect(page.locator('#panel-find .summary h2')).toHaveText('Perfect!')

  // A name that takes "the" reads that way in a sentence
  await openTab(page, 'Neighbors')
  const neighbors = page.locator('#panel-neighbors .quiz:visible').first()
  await neighbors.locator('button.start').click()
  await neighbors.getByLabel('Your answer').fill('Northwest Territories')
  await neighbors.getByRole('button', { name: 'Check' }).click()
  await expect(neighbors.locator('.feedback')).toContainText(/^(✓ (the )?Northwest Territories|That's the Northwest Territories itself|The Northwest Territories doesn't border)/)

  await page.getByLabel('Map', { exact: true }).selectOption('us-states')
  await expect(page.locator('#panel-find path.place[data-place-id="06"]')).toBeAttached()
})

test("Mexico: a state in Explore, a quiz question, Mexico City's click box, and \"the State of Mexico\" in a sentence", async ({ page }) => {
  await openApp(page)
  await page.getByLabel('Map', { exact: true }).selectOption('mexico')
  await expect(page.locator('#panel-explore path.place[data-place-id="OAX"]')).toBeAttached()
  // Mexico City, Tlaxcala and Morelos are too small to click on the full map: each has a box beside it
  for (const id of ['CMX', 'TLA', 'MOR']) await expect(page.locator(`#panel-explore .callouts rect[data-place-id="${id}"]`)).toBeAttached()
  await clickState(page, '#panel-explore', 'OAX')
  const info = page.locator('#panel-explore .info')
  await expect(info.locator('h2')).toContainText('Oaxaca')
  await expect(info).toContainText('Oaxaca City')
  await expect(page.locator('#panel-explore .fun-facts li')).toHaveCount(3)

  // Find it asks about all 32, and names the State of Mexico with "the"
  await openTab(page, 'Find it')
  // Mexico's official term for its 31 states and Mexico City
  await expect(page.locator('#panel-find .prompt')).toContainText('32 federal entities — ready?')
  await page.locator('#panel-find button.start').click()
  await expect(page.locator('#panel-find .prompt .muted')).toHaveText('1 of 32')
  const ids: Record<string, string> = Object.fromEntries(mexico.map((p) => [p.nameInSentence ?? p.name, p.id]))
  for (let i = 0; i < 32; i++) {
    const asked = (await page.locator('#panel-find .ask strong').textContent())!
    if (asked.includes('State of Mexico')) expect(asked).toBe('the State of Mexico')
    expect(ids[asked], `a state named "${asked}"`).toBeDefined()
    await clickState(page, '#panel-find', ids[asked])
  }
  await expect(page.locator('#panel-find .summary h2')).toHaveText('Perfect!')

  // The Capitals quiz leaves out Mexico City, which has no separate capital
  await openTab(page, 'Capitals')
  await expect(page.locator('#panel-capitals .quiz:visible .toolbar select option').first()).toHaveText('All 31')
})
