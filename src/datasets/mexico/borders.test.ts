import { describe, expect, it } from 'vitest'
import { loadDataset } from '../dataset'
import mexico from '.'

// The Neighbors quiz and Name it's wrong options use borders read from the map's shapes (plus the two the
// shapes reduce to a point; see extraBorders). These check them against each state's Wikipedia article.
const ds = await loadDataset(mexico)
const bordersOf = (id: string) => [...ds.neighbors[id]].sort()

describe('Mexican state borders', () => {
  it('Mexico City borders only the State of Mexico and Morelos', () => {
    expect(bordersOf('CMX')).toEqual(['MEX', 'MOR'])
  })

  it('the State of Mexico surrounds Mexico City and borders eight in all', () => {
    expect(bordersOf('MEX')).toEqual(['CMX', 'GRO', 'HID', 'MIC', 'MOR', 'PUE', 'QUE', 'TLA'])
  })

  it('Zacatecas borders Nuevo León and Guanajuato, which the shapes reduce to a point', () => {
    expect(bordersOf('ZAC')).toEqual(['AGU', 'COA', 'DUR', 'GUA', 'JAL', 'NAY', 'NLE', 'SLP'])
    expect(bordersOf('NLE')).toContain('ZAC')
    expect(bordersOf('GUA')).toContain('ZAC')
  })

  it('Baja California Sur borders only Baja California, and Veracruz borders seven states', () => {
    expect(bordersOf('BCS')).toEqual(['BCN'])
    expect(bordersOf('VER')).toEqual(['CHP', 'HID', 'OAX', 'PUE', 'SLP', 'TAB', 'TAM'])
  })

  it('every border goes both ways', () => {
    for (const [id, neighbors] of Object.entries(ds.neighbors)) {
      for (const n of neighbors) expect(ds.neighbors[n], `${n} should border ${id}`).toContain(id)
    }
  })
})
