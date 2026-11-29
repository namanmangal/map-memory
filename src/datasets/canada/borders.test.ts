import { describe, expect, it } from 'vitest'
import { loadDataset } from '../dataset'
import canada from '.'

// The Neighbors quiz and Name it's wrong options use borders read from the map's shapes. These check
// them against known facts.
const ds = await loadDataset(canada)
const bordersOf = (id: string) => [...ds.neighbors[id]].sort()

describe('Canadian province and territory borders', () => {
  it('the Northwest Territories border Yukon, British Columbia, Alberta, Saskatchewan and Nunavut', () => {
    expect(bordersOf('NT')).toEqual(['AB', 'BC', 'NU', 'SK', 'YT'])
  })

  it("places meeting only at Canada's Four Corners (Saskatchewan, Manitoba, NWT, Nunavut) are not neighbors", () => {
    expect(bordersOf('SK')).toEqual(['AB', 'MB', 'NT'])
    expect(bordersOf('MB')).toEqual(['NU', 'ON', 'SK'])
  })

  it('borders across water are not counted, and Prince Edward Island borders none', () => {
    // Ontario and Quebec touch Nunavut's islands only across Hudson Bay and James Bay
    expect(bordersOf('ON')).toEqual(['MB', 'QC'])
    expect(bordersOf('QC')).toEqual(['NB', 'NL', 'ON'])
    expect(bordersOf('PE')).toEqual([])
  })

  it('every border goes both ways', () => {
    for (const [id, neighbors] of Object.entries(ds.neighbors)) {
      for (const n of neighbors) expect(ds.neighbors[n], `${n} should border ${id}`).toContain(id)
    }
  })
})
