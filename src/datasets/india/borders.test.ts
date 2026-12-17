import { describe, expect, it } from 'vitest'
import { loadDataset } from '../dataset'
import india from '.'

// The Neighbors quiz and Name it's wrong options use borders read from the map's shapes. These check
// them against each state's Wikipedia article.
const ds = await loadDataset(india)
const bordersOf = (id: string) => [...ds.neighbors[id]].sort()

describe('Indian state and union territory borders', () => {
  it('follow the 2014 line: Andhra Pradesh reaches Chhattisgarh, and Telangana does not reach Odisha', () => {
    expect(bordersOf('AP')).toContain('CG')
    expect(bordersOf('TG')).toEqual(['AP', 'CG', 'KA', 'MH'])
    expect(bordersOf('OD')).toEqual(['AP', 'CG', 'JH', 'WB'])
  })

  it("include Puducherry's enclaves: Mahé in Kerala and Yanam in Andhra Pradesh", () => {
    expect(bordersOf('PY')).toEqual(['AP', 'KL', 'TN'])
  })

  it('Sikkim borders only West Bengal, and Uttar Pradesh borders nine', () => {
    expect(bordersOf('SK')).toEqual(['WB'])
    expect(bordersOf('UP')).toEqual(['BR', 'CG', 'DL', 'HP', 'HR', 'JH', 'MP', 'RJ', 'UK'])
  })

  it('the island territories border nothing', () => {
    expect(bordersOf('AN')).toEqual([])
    expect(bordersOf('LD')).toEqual([])
  })

  it('every border goes both ways', () => {
    for (const [id, neighbors] of Object.entries(ds.neighbors)) {
      for (const n of neighbors) expect(ds.neighbors[n], `${n} should border ${id}`).toContain(id)
    }
  })
})
