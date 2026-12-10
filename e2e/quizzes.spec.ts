import { capitalOf, clickState, expect, findAsked, idOfCapital, idOfName, nameOf, neighborsOf, openApp, openTab, quiz, test } from './fixtures'

test('Find it: a perfect region run shows a summary, a best score and a History entry', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Find it')
  const find = '#panel-find'
  await page.locator(`${find} .toolbar select`).selectOption('Northeast')
  await page.locator(`${find} button.start`).click()
  for (let i = 0; i < 9; i++) await findAsked(page, find)

  await expect(page.locator(`${find} .summary h2`)).toHaveText('Perfect!')
  await expect(page.locator(`${find} .toolbar`)).toContainText('Best: 9/9')
  await openTab(page, 'History')
  await expect(page.locator('#panel-history tbody tr').first()).toContainText('Find it')
})

test('Name it: picking the highlighted state moves on', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Name it')
  const name = quiz(page, 'name')
  await name.getByRole('button', { name: 'Choose' }).click()
  await name.locator('button.start').click()
  const id = await name.locator('path.place.target').getAttribute('data-place-id')
  await name.locator('.choices').getByRole('button', { name: nameOf(id!), exact: true }).click()
  await expect(name.locator('.prompt .muted')).toHaveText('2 of 50')
  await expect(name.locator('.feedback')).toContainText(`✓ ${nameOf(id!)}`)
})

test('Capitals: typing the capital, and finding the state on the map', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Capitals')
  let capitals = quiz(page, 'capitals')
  await capitals.locator('button.start').click()
  const state = await capitals.locator('.ask strong').textContent()
  await capitals.getByLabel('Your answer').fill(capitalOf(idOfName(state!)))
  await capitals.getByRole('button', { name: 'Check' }).click()
  await expect(capitals.locator('.prompt .muted')).toHaveText('2 of 50')

  await capitals.getByRole('button', { name: 'On the map' }).click()
  capitals = quiz(page, 'capitals')
  await capitals.locator('button.start').click()
  const capital = await capitals.locator('.ask strong').textContent()
  await capitals.locator(`path.place[data-place-id="${idOfCapital(capital!)}"]`).dispatchEvent('click')
  await expect(capitals.locator('.prompt .muted')).toHaveText('2 of 50')
})

test('Drag & drop: tapping a name then its state places it', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Drag & drop')
  const drag = '#panel-drag'
  await page.locator(`${drag} button.start`).click()
  const chip = page.locator(`${drag} .tray .chip`).first()
  const name = (await chip.textContent())!
  await chip.click()
  await clickState(page, drag, idOfName(name))
  await expect(page.locator(`${drag} .prompt .muted`)).toHaveText('1 of 50 placed')
  await expect(page.locator(`${drag} .tray .chip`, { hasText: name })).toHaveCount(0)
})

test('Drag & drop: leaving the window mid-drag drops the name, and dragging works again after resuming', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Drag & drop')
  const drag = '#panel-drag'
  await page.locator(`${drag} button.start`).click()
  const chip = page.locator(`${drag} .tray .chip`, { hasText: /^Texas$/ })
  // Texas is near the end of the list of names, which scrolls inside its box
  await chip.scrollIntoViewIfNeeded()
  const from = (await chip.boundingBox())!
  const texas = (await page.locator(`${drag} path.place[data-place-id="48"]`).boundingBox())!

  // Start dragging, then leave the window: the quiz pauses and the dragged name is dropped
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x - 40, from.y + 40, { steps: 5 })
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.locator(`${drag} .prompt`)).toContainText('Paused')
  await page.mouse.up()

  // After resuming, a whole drag onto the state still places it (the list of names comes back
  // scrolled to the top, so find Texas again)
  await page.getByRole('button', { name: 'Resume quiz' }).click()
  await chip.scrollIntoViewIfNeeded()
  const again = (await chip.boundingBox())!
  await page.mouse.move(again.x + again.width / 2, again.y + again.height / 2)
  await page.mouse.down()
  await page.mouse.move(texas.x + texas.width / 2, texas.y + texas.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect(page.locator(`${drag} .prompt .muted`)).toHaveText('1 of 50 placed')
  await expect(chip).toHaveCount(0)
})

test('Shapes: naming the outline, typed or chosen, moves on', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Shapes')
  let shapes = quiz(page, 'shapes')
  await shapes.locator('button.start').click()
  // Only the outline shows, not the map
  await expect(shapes.locator('path.place[data-place-id]')).toHaveCount(0)
  let id = await shapes.locator('.shape-view path').getAttribute('data-shape-id')
  await shapes.getByLabel('Your answer').fill(nameOf(id!))
  await shapes.getByRole('button', { name: 'Check' }).click()
  await expect(shapes.locator('.prompt .muted')).toHaveText('2 of 50')
  await expect(shapes.locator('.feedback')).toContainText(`✓ ${nameOf(id!)}`)

  await shapes.getByRole('button', { name: 'Choose', exact: true }).click()
  shapes = quiz(page, 'shapes')
  await shapes.locator('button.start').click()
  id = await shapes.locator('.shape-view path').getAttribute('data-shape-id')
  await shapes.locator('.choices').getByRole('button', { name: nameOf(id!), exact: true }).click()
  await expect(shapes.locator('.prompt .muted')).toHaveText('2 of 50')
})

test("Neighbors: the map shows only what's named; a wrong state costs a try", async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Neighbors')
  const neighbors = quiz(page, 'neighbors')
  await neighbors.locator('button.start').click()
  // Alaska and Hawaii border no state, so they're not asked
  await expect(neighbors.locator('.prompt .muted')).toHaveText('1 of 48')
  const asked = idOfName((await neighbors.locator('.ask strong').textContent())!)
  const borders = neighborsOf(asked)
  const drawn = neighbors.locator('path.place[data-place-id]')
  await expect(drawn).toHaveCount(1)
  await expect(neighbors.locator(`path.place.target[data-place-id="${asked}"]`)).toHaveCount(1)

  // A state that doesn't border it
  const far = ['15', '02'].find((id) => id !== asked)!
  await neighbors.getByLabel('Your answer').fill(nameOf(far))
  await neighbors.getByRole('button', { name: 'Check' }).click()
  await expect(neighbors.locator('.feedback')).toContainText(`${nameOf(far)} doesn't border ${nameOf(asked)} · 2 tries left`)

  // Each neighbor appears on the map as it's named; the last one moves on
  for (const [i, id] of borders.entries()) {
    if (i < borders.length - 1) await expect(neighbors.locator('.found-count')).toHaveText(`${i} of ${borders.length} found`)
    await neighbors.getByLabel('Your answer').fill(nameOf(id))
    await neighbors.getByRole('button', { name: 'Check' }).click()
    if (i < borders.length - 1) await expect(drawn).toHaveCount(i + 2)
  }
  await expect(neighbors.locator('.prompt .muted')).toHaveText('2 of 48')
  await expect(neighbors.locator('.feedback')).toContainText(`✓ All ${borders.length} found for ${nameOf(asked)}`)

  // Show answer draws the ones not named, and Next moves on
  const next = idOfName((await neighbors.locator('.ask strong').textContent())!)
  await neighbors.getByRole('button', { name: 'Show answer' }).click()
  await expect(drawn).toHaveCount(1 + neighborsOf(next).length)
  await neighbors.getByRole('button', { name: 'Next' }).click()
  await expect(neighbors.locator('.prompt .muted')).toHaveText('3 of 48')
})

test('Neighbors: a perfect region run, choosing, shows a summary and a History entry', async ({ page }) => {
  await openApp(page)
  await openTab(page, 'Neighbors')
  let neighbors = quiz(page, 'neighbors')
  await neighbors.getByRole('button', { name: 'Choose', exact: true }).click()
  neighbors = quiz(page, 'neighbors')
  await neighbors.locator('.toolbar select').selectOption('Northeast')
  await neighbors.locator('button.start').click()
  for (let i = 0; i < 9; i++) {
    const asked = idOfName((await neighbors.locator('.ask strong').textContent())!)
    for (const id of neighborsOf(asked)) {
      await neighbors.locator('.choices').getByRole('button', { name: nameOf(id), exact: true }).click()
    }
  }
  await expect(neighbors.locator('.summary h2')).toHaveText('Perfect!')
  await expect(neighbors.locator('.toolbar')).toContainText('Best: 9/9')
  await openTab(page, 'History')
  await expect(page.locator('#panel-history tbody tr').first()).toContainText('Neighbors · Choose')
})
