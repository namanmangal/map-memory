import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { inSentence, useDataset } from '../datasets/dataset'
import type { Place } from '../datasets/types'
import { MapView } from '../map/MapView'
import { checkNeighbor, neighborChoices } from '../lib/neighbors'
import { playSound } from '../lib/sound'
import { shuffle } from '../lib/util'
import { QuizShell, type GameProps, type ModeProps } from './QuizShell'
import { QuizPaused, QuizStart } from './QuizStart'
import { QuizTimer } from './QuizTimer'
import { ResultLegend, Summary } from './Summary'
import { MAX_ATTEMPTS, resultFor, useQuizRun } from './useQuizRun'

type InputStyle = 'type' | 'choose'
const STYLES: { id: InputStyle; label: string }[] = [
  { id: 'type', label: 'Type' },
  { id: 'choose', label: 'Choose' },
]

/**
 * "Which states border Missouri?" — name every neighbor of a place. The map shows only the place asked
 * about, and each neighbor appears as it's named, so the map never gives the answers away.
 * As in Name it, each answer style is a separate quiz, all kept mounted.
 */
export function NeighborsMode({ active }: ModeProps) {
  const ds = useDataset()
  const [style, setStyle] = useState<InputStyle>('type')
  // Places with no neighbors (islands, like Hawaii and Alaska) have nothing to ask.
  const hasNeighbors = (p: Place) => (ds.neighbors[p.id] ?? []).length > 0
  const styleToggle = (
    <span className="segmented" role="group" aria-label="How to answer">
      {STYLES.map((s) => (
        <button key={s.id} className={style === s.id ? 'on' : ''} aria-pressed={style === s.id} onClick={() => setStyle(s.id)}>
          {s.label}
        </button>
      ))}
    </span>
  )
  return (
    <>
      {STYLES.map(({ id }) => (
        <div key={id} hidden={style !== id}>
          <QuizShell
            mode={`neighbors-${id}`}
            active={active && style === id}
            eligible={hasNeighbors}
            render={(props) => <NeighborsGame {...props} style={id} styleToggle={styleToggle} />}
          />
        </div>
      ))}
    </>
  )
}

/**
 * One place at a time: name all its neighbors. Three wrong names and the rest are shown; the place's
 * result is the try it was finished on, as in the other quizzes (no wrong names = 1st try).
 */
function NeighborsGame({
  ids,
  focusIds,
  bestKey,
  active,
  autoStart,
  meta,
  onFinish,
  onRestart,
  style,
  styleToggle,
}: GameProps & { style: InputStyle; styleToggle: ReactNode }) {
  const ds = useDataset()
  const { noun } = ds.config
  const [queue] = useState(() => shuffle(ids))
  const { started, begin, paused, pauseReason, pause, resume, live, running, results, resolve, finish, elapsed, done } = useQuizRun(
    ids,
    bestKey,
    active,
    autoStart,
    meta,
    onFinish,
  )
  const [found, setFound] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [wrongChoices, setWrongChoices] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const [note, setNote] = useState('')

  const current = queue.find((id) => !results[id])
  const neighbors = current ? (ds.neighbors[current] ?? []) : []
  const revealed = mistakes >= MAX_ATTEMPTS
  const allIds = useMemo(() => ds.places.map((p) => p.id), [ds])
  const choices = useMemo(
    () => (current ? neighborChoices(current, ds.neighbors, allIds, ds.distance) : []),
    [ds, current, allIds],
  )
  const nameOf = (id: string) => ds.byId[id].name
  /** The name inside a sentence ("the Northwest Territories") */
  const said = (id: string) => inSentence(ds.byId[id])
  const byName = (a: string, b: string) => nameOf(a).localeCompare(nameOf(b))

  /** Moves to the next place, carrying over a note about the one just finished. */
  const advance = (note = '') => {
    if (!current) return
    resolve(current, resultFor(mistakes))
    setFound([])
    setMistakes(0)
    setWrongChoices([])
    setTyped('')
    setNote(note)
  }

  /** A neighbor named: the last one finishes this place. */
  const foundOne = (id: string, typo = false) => {
    if (!current) return
    playSound('correct')
    const next = [...found, id]
    if (next.length === neighbors.length) {
      advance(`✓ All ${neighbors.length} found for ${said(current)}`)
    } else {
      setFound(next)
      setNote(typo ? `✓ Close enough — it's spelled ${nameOf(id)}` : `✓ ${nameOf(id)}`)
    }
  }

  const miss = (note: string) => {
    playSound('wrong')
    setNote(note)
    setMistakes((m) => m + 1)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!current || revealed || !typed.trim()) return
    const guess = checkNeighbor(typed, current, neighbors, found, ds.places)
    setTyped('')
    if (guess.kind === 'found') foundOne(guess.id, guess.typo)
    else if (guess.kind === 'again')
      setNote(guess.id === current ? `That's ${said(current)} itself` : `${capitalize(said(guess.id))} is already found`)
    else miss(guess.id ? `${capitalize(said(guess.id))} doesn't border ${said(current)}` : `Not ${typed.trim()}`)
  }

  const choose = (id: string) => {
    if (!current || revealed) return
    if (neighbors.includes(id)) return foundOne(id)
    setWrongChoices((w) => [...w, id])
    miss(`${capitalize(said(id))} doesn't border ${said(current)}`)
  }

  const asking = live && !finish && current
  const missing = neighbors.filter((id) => !found.includes(id)).sort(byName)
  // While a place is asked, only it and the neighbors named so far are drawn (all of them once revealed).
  const shown = asking ? new Set([current, ...found, ...(revealed ? neighbors : [])]) : undefined
  const classFor = (id: string) => {
    if (!started) return undefined
    if (!asking) return results[id]
    if (id === current) return 'target'
    return found.includes(id) ? 'first' : 'missed'
  }
  const toTry = MAX_ATTEMPTS - mistakes

  return (
    <div className="game">
      <div className="prompt" aria-live="polite">
        {!started && (
          <QuizStart count={ids.length} onStart={begin}>
            {styleToggle}
          </QuizStart>
        )}
        {paused && (
          <QuizPaused elapsed={elapsed()} reason={pauseReason} onResume={resume}>
            {styleToggle}
          </QuizPaused>
        )}
        {finish && styleToggle}
        {asking && (
          <>
            <span className="muted">
              {done + 1} of {ids.length}
            </span>
            <span className="ask">
              Which {noun.many} border <strong>{said(current)}</strong>?
            </span>
            <span className="found-count">
              {found.length} of {neighbors.length} found
            </span>
            {styleToggle}
            <QuizTimer elapsed={elapsed} running={running} onPause={pause} />
          </>
        )}
      </div>

      {asking && (
        <div className="answer">
          {style === 'choose' ? (
            <div className="choices">
              {choices.map((id) => {
                const isFound = found.includes(id)
                const isWrong = wrongChoices.includes(id)
                return (
                  <button
                    key={id}
                    disabled={isFound || isWrong || revealed}
                    className={isFound || (revealed && neighbors.includes(id)) ? 'reveal' : isWrong ? 'wrong' : ''}
                    onClick={() => choose(id)}
                  >
                    {nameOf(id)}
                  </button>
                )
              })}
            </div>
          ) : (
            !revealed && (
              <form className="type-form" onSubmit={submit}>
                <input
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={`A bordering ${noun.one}`}
                  aria-label="Your answer"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit">Check</button>
              </form>
            )
          )}
          <div className="feedback">
            {revealed ? (
              <>
                {missing.length === 1 ? 'The one left was' : 'The ones left were'}{' '}
                <strong>{missing.map(said).join(', ')}</strong>.{' '}
                <button onClick={() => advance()}>Next</button>
              </>
            ) : (
              <>
                {note}
                {mistakes > 0 && ` · ${toTry} ${toTry === 1 ? 'try' : 'tries'} left`}{' '}
                <button className="link" onClick={() => setMistakes(MAX_ATTEMPTS)}>
                  Show answer
                </button>
              </>
            )}
          </div>
          {style === 'type' && found.length > 0 && (
            <p className="muted found-list">Found: {[...found].sort(byName).map(nameOf).join(', ')}</p>
          )}
        </div>
      )}

      <MapView
        // While asking, neighbors outside the chosen region are drawn as normal too.
        activeIds={asking ? undefined : new Set(ids)}
        onlyIds={shown}
        focusIds={focusIds}
        // While asking, centered on the place, zoomed out far enough for all its neighbors: centered, so
        // the view doesn't hint which side they're on. Otherwise (before, while paused, after), the region.
        zoomTarget={
          asking
            ? { id: current, levelOf: [current, ...neighbors], nonce: (done + 1) * 2 }
            : { nonce: (done + 1) * 2 + 1 }
        }
        classFor={classFor}
        labelFor={(id) => (asking ? (shown?.has(id) ? ds.byId[id].code : undefined) : results[id] ? ds.byId[id].code : undefined)}
        tooltipFor={(id) => (asking ? (shown?.has(id) ? nameOf(id) : undefined) : results[id] ? nameOf(id) : undefined)}
      />
      {asking ? (
        <div className="legend result-legend">
          <span>
            <i className="target" /> Asked about
          </span>
          <span>
            <i className="first" /> Named
          </span>
          {revealed && (
            <span>
              <i className="missed" /> Not named
            </span>
          )}
        </div>
      ) : (
        <ResultLegend />
      )}
      {finish && <Summary ids={ids} results={results} finish={finish} onRestart={onRestart} />}
    </div>
  )
}

/** Starts a sentence with a name: "The Northwest Territories doesn't border…" */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
