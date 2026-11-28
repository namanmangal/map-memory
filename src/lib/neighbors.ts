/** The Neighbors quiz's rules: checking a typed neighbor, and the names offered to choose from. */
import { canonical, checkTyped } from './answers'
import { shuffle } from './util'

type Named = { id: string; name: string; code: string }

/**
 * What a typed answer means for "Which states border Missouri?":
 * - `found`: a neighbor not found yet (`typo` if it was one letter off)
 * - `again`: a neighbor already found, or the asked place itself (neither counts as a mistake)
 * - `wrong`: anything else, with the place it names, if it names one exactly
 */
export type NeighborGuess =
  | { kind: 'found'; id: string; typo: boolean }
  | { kind: 'again'; id: string }
  | { kind: 'wrong'; id?: string }

export function checkNeighbor(
  typed: string,
  asked: string,
  neighbors: string[],
  found: string[],
  places: Named[],
): NeighborGuess {
  const answers = new Set(places.map((p) => canonical(p.name)))
  // An exact name (or code) first: so a place that's one letter off a neighbor's name is still that place.
  const exact = places.find((p) => checkTyped(typed, p.name, answers, p.code) === 'right')
  if (exact) {
    if (exact.id === asked || found.includes(exact.id)) return { kind: 'again', id: exact.id }
    return neighbors.includes(exact.id) ? { kind: 'found', id: exact.id, typo: false } : { kind: 'wrong', id: exact.id }
  }
  const byId = Object.fromEntries(places.map((p) => [p.id, p]))
  const close = neighbors.find((id) => !found.includes(id) && checkTyped(typed, byId[id].name, answers) === 'typo')
  return close ? { kind: 'found', id: close, typo: true } : { kind: 'wrong' }
}

/**
 * Names to choose from: every neighbor, plus `decoys` places that don't border it but are close by
 * (bordering a neighbor first, then the nearest others), so they're easy to mistake for neighbors. Shuffled.
 */
export function neighborChoices(
  asked: string,
  neighborsOf: Record<string, string[]>,
  allIds: string[],
  distance: (a: string, b: string) => number,
  decoys = 4,
): string[] {
  const neighbors = neighborsOf[asked] ?? []
  const notNeighbor = (id: string) => id !== asked && !neighbors.includes(id)
  const twoAway = [...new Set(neighbors.flatMap((n) => neighborsOf[n] ?? []))].filter(notNeighbor)
  const nearest = allIds.filter(notNeighbor).sort((a, b) => distance(asked, a) - distance(asked, b))
  const picked: string[] = []
  for (const id of [...shuffle(twoAway), ...nearest]) {
    if (picked.length < decoys && !picked.includes(id)) picked.push(id)
  }
  return shuffle([...neighbors, ...picked])
}
