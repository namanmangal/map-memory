import { Fragment, useMemo, useState } from 'react'
import { ALL_GROUPS, useDataset, type LoadedDataset } from '../datasets/dataset'
import { loadRuns, useProgress, type RunRecord } from '../lib/progress'
import { formatTime } from '../lib/util'
import { ResultBreakdown } from './Summary'
import { MAX_ATTEMPTS, scoreOf } from './useQuizRun'

/** Display names for the quiz `mode` strings stored with each run */
const QUIZ_LABELS: Record<string, string> = {
  find: 'Find it',
  'name-type': 'Name it · Type',
  'name-choose': 'Name it · Choose',
  'shape-type': 'Shapes · Type',
  'shape-choose': 'Shapes · Choose',
  'neighbors-type': 'Neighbors · Type',
  'neighbors-choose': 'Neighbors · Choose',
  drag: 'Drag & drop',
  daily: 'Daily challenge',
  'capital-type': 'Capitals · Type',
  'capital-choose': 'Capitals · Choose',
  'capital-map': 'Capitals · On the map',
}

const ALL = 'all'

/**
 * Saved runs, limited to places that exist in this map: results for unknown ids are dropped, and a
 * run left with nothing is skipped — so nothing below looks up a place that isn't there. (`hasOwn`,
 * not `in`, so names like "toString" or "__proto__" don't pass as places.)
 */
function runsFor(ds: LoadedDataset, saved: RunRecord[]): RunRecord[] {
  return saved
    .map((run) => ({ ...run, results: Object.fromEntries(Object.entries(run.results).filter(([id]) => Object.hasOwn(ds.byId, id))) }))
    .filter((run) => Object.keys(run.results).length > 0)
}

/** Quizzes this map offers: Capitals only when its places have capitals. */
const quizzesFor = (hasCapitals: boolean) =>
  Object.entries(QUIZ_LABELS).filter(([id]) => hasCapitals || !id.startsWith('capital-'))

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

/** Every finished quiz run, newest first, with the full breakdown on demand. */
export function HistoryMode() {
  const ds = useDataset()
  // Runs are saved by quizzes in other tabs of the app (or other browser tabs), sometimes just after
  // they finish (a daily run once it's settled whether it counted): re-read whenever progress changes.
  useProgress()
  const saved = loadRuns(ds.config.id) // a new list only when history changes, so the memo below holds otherwise
  const runs = useMemo(() => runsFor(ds, saved), [ds, saved])
  const [quiz, setQuiz] = useState(ALL)
  const [group, setGroup] = useState(ALL)
  const [openId, setOpenId] = useState<string | null>(null)

  const shown = runs.filter((r) => (quiz === ALL || r.mode === quiz) && (group === ALL || r.group === group)).reverse()
  const totalMs = shown.reduce((sum, r) => sum + r.ms, 0)
  const groupLabel = (g: string) => (g === ALL_GROUPS ? `All ${ds.places.length}` : g)

  if (runs.length === 0) {
    return (
      <div className="history empty">
        <h2>No quizzes yet</h2>
        <p className="muted">
          Finish a quiz in {ds.hasCapitals ? 'Daily, Find it, Name it, Drag & drop or Capitals' : 'Daily, Find it, Name it or Drag & drop'}{' '}
          and it'll show up here, with your score, time and every{' '}
          {ds.config.noun.one} you got right or missed.
        </p>
      </div>
    )
  }

  return (
    <div className="history">
      <div className="toolbar">
        <label>
          Quiz{' '}
          <select value={quiz} onChange={(e) => setQuiz(e.target.value)}>
            <option value={ALL}>All quizzes</option>
            {quizzesFor(ds.hasCapitals).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          {ds.config.groupLabel}{' '}
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value={ALL}>Any</option>
            <option value={ALL_GROUPS}>{groupLabel(ALL_GROUPS)}</option>
            {ds.config.groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <span className="muted totals">
          {shown.length} {shown.length === 1 ? 'run' : 'runs'} · {formatTime(totalMs)} total
        </span>
      </div>

      {shown.length === 0 ? (
        <p className="muted">No runs match these filters.</p>
      ) : (
        <div className="table-scroll">
          <table className="runs">
            <thead>
              <tr>
                <th>Date</th>
                <th>Quiz</th>
                <th>{ds.config.groupLabel}</th>
                <th className="num">First try</th>
                <th className="num">Time</th>
                <th aria-label="Details" />
              </tr>
            </thead>
            <tbody>
              {shown.map((run) => (
                <RunRow
                  key={run.id}
                  run={run}
                  open={openId === run.id}
                  onToggle={() => setOpenId((o) => (o === run.id ? null : run.id))}
                  // A daily challenge is a handful of places from the whole map, not a region.
                  groupLabel={
                    run.mode === 'daily' ? `${Object.keys(run.results).length} ${ds.config.noun.many}` : groupLabel(run.group)
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function RunRow({
  run,
  open,
  onToggle,
  groupLabel,
}: {
  run: RunRecord
  open: boolean
  onToggle: () => void
  groupLabel: string
}) {
  const ids = Object.keys(run.results)
  const { first, total, firstPct, gotPct } = scoreOf(ids, run.results)

  return (
    <Fragment>
      <tr className={`run ${open ? 'open' : ''}`} onClick={onToggle}>
        <td>{dateFormat.format(new Date(run.date))}</td>
        <td>{QUIZ_LABELS[run.mode] ?? run.mode}</td>
        <td>
          {groupLabel}
          {run.practice && <span className="pill">Practice</span>}
        </td>
        <td className="num">
          {first}/{total} <span className="muted">· {firstPct}%</span>
        </td>
        <td className="num">{formatTime(run.ms)}</td>
        <td className="num">
          <button
            className="link"
            aria-expanded={open}
            onClick={(e) => {
              e.stopPropagation()
              onToggle()
            }}
          >
            {open ? 'Hide' : 'Details'}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="run-details">
          <td colSpan={6}>
            <p className="muted">
              {gotPct}% within {MAX_ATTEMPTS} tries
            </p>
            <ResultBreakdown ids={ids} results={run.results} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}
