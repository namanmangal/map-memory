import { describe, expect, it } from 'vitest'
import { loadDataset } from '../datasets/dataset'
import india from '../datasets/india'
import { choicesFor } from './choices'

const ds = await loadDataset(india)

describe('answer options', () => {
  it('never offer the same answer twice: Punjab and Haryana share the capital Chandigarh', () => {
    for (let run = 0; run < 50; run++) {
      for (const id of ['PB', 'HR']) {
        const capitals = choicesFor(ds, id, 'capital').map((o) => ds.byId[o].capital)
        expect(capitals).toHaveLength(4)
        expect(new Set(capitals).size).toBe(4)
      }
    }
  })

  it('leave out places with no capital from the Capitals quiz (Chandigarh is a city, not a state with one)', () => {
    for (let run = 0; run < 50; run++) expect(choicesFor(ds, 'PB', 'capital')).not.toContain('CH')
  })
})
