import { describe, expect, it } from 'vitest'
import { checkNeighbor, neighborChoices } from './neighbors'

// A small made-up map: Missouri borders Iowa, Kansas and Illinois; Iowa and Kansas also border Nebraska;
// Ohio borders none of them and is farthest away.
const places = [
  { id: 'MO', name: 'Missouri', code: 'MO' },
  { id: 'IA', name: 'Iowa', code: 'IA' },
  { id: 'KS', name: 'Kansas', code: 'KS' },
  { id: 'IL', name: 'Illinois', code: 'IL' },
  { id: 'NE', name: 'Nebraska', code: 'NE' },
  { id: 'OH', name: 'Ohio', code: 'OH' },
]
const neighborsOf: Record<string, string[]> = {
  MO: ['IA', 'KS', 'IL'],
  IA: ['MO', 'NE', 'IL'],
  KS: ['MO', 'NE'],
  IL: ['MO', 'IA'],
  NE: ['IA', 'KS'],
  OH: [],
}
const check = (typed: string, found: string[] = []) => checkNeighbor(typed, 'MO', neighborsOf.MO, found, places)

describe('checking a typed neighbor', () => {
  it('finds a neighbor by name or code, ignoring case', () => {
    expect(check('kansas')).toEqual({ kind: 'found', id: 'KS', typo: false })
    expect(check('IA')).toEqual({ kind: 'found', id: 'IA', typo: false })
  })

  it('forgives a one-letter typo in a neighbor not found yet', () => {
    expect(check('Ilinois')).toEqual({ kind: 'found', id: 'IL', typo: true })
    expect(check('Ilinois', ['IL'])).toEqual({ kind: 'wrong' })
  })

  it("doesn't count a neighbor already found, or the state asked about, as a mistake", () => {
    expect(check('Kansas', ['KS'])).toEqual({ kind: 'again', id: 'KS' })
    expect(check('Missouri')).toEqual({ kind: 'again', id: 'MO' })
  })

  it('names the state when it is a real one that does not border', () => {
    expect(check('Nebraska')).toEqual({ kind: 'wrong', id: 'NE' })
    expect(check('Atlantis')).toEqual({ kind: 'wrong' })
  })
})

describe('names to choose from', () => {
  const distance = (a: string, b: string) => (a === b ? 0 : b === 'OH' ? 100 : 10)

  it('offers every neighbor plus nearby states that do not border it', () => {
    const choices = neighborChoices('MO', neighborsOf, places.map((p) => p.id), distance, 2)
    expect([...choices].sort()).toEqual(['IA', 'IL', 'KS', 'NE', 'OH'])
  })

  it('prefers decoys that border a neighbor', () => {
    const choices = neighborChoices('MO', neighborsOf, places.map((p) => p.id), distance, 1)
    expect([...choices].sort()).toEqual(['IA', 'IL', 'KS', 'NE'])
  })
})
