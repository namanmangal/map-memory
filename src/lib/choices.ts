/** Which places a Name it or Capitals quiz can ask about, and the four options it offers for each. */
import type { LoadedDataset } from '../datasets/dataset'
import type { Place } from '../datasets/types'
import { shuffle } from './util'

/** What a quiz asks about each place: its name or its capital */
export type Ask = 'name' | 'capital'

/** Places this quiz can ask about: every place for names, only places with a capital for capitals. */
export const canAsk = (ask: Ask) => (p: Place) => ask === 'name' || Boolean(p.capital)

/**
 * Three wrong options that are easy to confuse with the answer: places bordering it first, then
 * places bordering those, then (for islands, or places with few neighbors) the nearest others.
 * Each tier is shuffled, so the same place gets different options from run to run. Only places the
 * quiz can ask about are candidates, filtered before anything is cut, so there are always three
 * wrong options when the quiz has three other places to offer.
 */
export function choicesFor(ds: LoadedDataset, id: string, ask: Ask): string[] {
  const askable = (other: string) => other !== id && canAsk(ask)(ds.byId[other])
  const borders = (ds.neighbors[id] ?? []).filter(askable)
  const twoAway = [...new Set((ds.neighbors[id] ?? []).flatMap((n) => ds.neighbors[n] ?? []))].filter(
    (n) => askable(n) && !borders.includes(n),
  )
  const byDistance = ds.places
    .map((p) => p.id)
    .filter(askable)
    .sort((a, b) => ds.distance(id, a) - ds.distance(id, b))
  const picked: string[] = []
  // Each option must read differently: two places can share an answer (Punjab and Haryana's capital is
  // Chandigarh), and offering it twice would make one of two identical buttons wrong.
  const answer = (p: string) => (ask === 'capital' ? ds.byId[p].capital : ds.byId[p].name)
  const distinct = (other: string) => [id, ...picked].every((p) => answer(p) !== answer(other))
  // The last tier is the rest of the list, nearest first and unshuffled: a final fallback only.
  for (const tier of [shuffle(borders), shuffle(twoAway), shuffle(byDistance.slice(0, 7)), byDistance]) {
    for (const other of tier) {
      if (picked.length < 3 && !picked.includes(other) && distinct(other)) picked.push(other)
    }
  }
  return shuffle([id, ...picked])
}
