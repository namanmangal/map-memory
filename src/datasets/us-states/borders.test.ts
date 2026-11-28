import { describe, expect, it } from 'vitest'
import { loadDataset } from '../dataset'
import usStates from '.'

// The Neighbors quiz and Name it's wrong options use borders read from the map's shapes. These check
// them against known facts. Ids are FIPS codes.
const ds = await loadDataset(usStates)
const bordersOf = (id: string) => [...ds.neighbors[id]].sort()

describe('US state borders', () => {
  it('Missouri and Tennessee each border eight states', () => {
    // IA, IL, KY, TN, AR, OK, KS, NE
    expect(bordersOf('29')).toEqual(['05', '17', '19', '20', '21', '31', '40', '47'])
    // KY, VA, NC, GA, AL, MS, AR, MO
    expect(bordersOf('47')).toEqual(['01', '05', '13', '21', '28', '29', '37', '51'])
  })

  it('states meeting only at a corner (Four Corners) are not neighbors', () => {
    // Arizona: CA, NV, UT, NM — not Colorado
    expect(bordersOf('04')).toEqual(['06', '32', '35', '49'])
    expect(bordersOf('08')).not.toContain('04')
  })

  it('borders across water are not counted: Michigan borders only Wisconsin, Indiana and Ohio', () => {
    expect(bordersOf('26')).toEqual(['18', '39', '55'])
  })

  it('Maine borders only New Hampshire, and Alaska and Hawaii border no state', () => {
    expect(bordersOf('23')).toEqual(['33'])
    expect(bordersOf('02')).toEqual([])
    expect(bordersOf('15')).toEqual([])
  })

  it('every border goes both ways', () => {
    for (const [id, neighbors] of Object.entries(ds.neighbors)) {
      for (const n of neighbors) expect(ds.neighbors[n], `${n} should border ${id}`).toContain(id)
    }
  })
})
