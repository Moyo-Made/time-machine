import { findPoi } from '../discovery/catalogue'
import { discover, EMPTY_JOURNAL, type Journal } from '../discovery/journal'
import type { Story, Verdict } from '../story/types'
import { NO_CASEWORK, parseCasework, type Casework } from './casework'

// What a visit leaves on the visitor's own device. Nothing here is sent
// anywhere. Whatever is read back is checked against the story and the world
// as they are now, so an old or damaged record can lose things but never
// break the page.

export interface SavedVisit extends Casework {
  readonly begun: boolean
  readonly step: number
  readonly journal: Journal
  readonly answers: Readonly<Record<string, Verdict>>
  readonly note: string
}

export const EMPTY_VISIT: SavedVisit = { begun: false, step: 0, journal: EMPTY_JOURNAL, answers: {}, note: '', ...NO_CASEWORK }

export const NOTE_LIMIT = 2000

const VERSION = 1
const keyFor = (story: Story) => `time-machine.visit.${story.site}`
const VERDICTS: readonly unknown[] = ['seen', 'reported', 'unknown'] satisfies Verdict[]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function parseVisit(text: string | null, story: Story): SavedVisit {
  let saved: unknown
  try {
    saved = JSON.parse(text ?? 'null')
  } catch {
    return EMPTY_VISIT
  }
  if (!isRecord(saved) || saved.version !== VERSION) return EMPTY_VISIT

  const step = typeof saved.step === 'number' && Number.isInteger(saved.step) ? saved.step : 0

  let journal = EMPTY_JOURNAL
  for (const id of Array.isArray(saved.found) ? saved.found : []) {
    const known = typeof id === 'string' ? findPoi(id) : undefined
    if (known) journal = discover(journal, known.poi.id, known.era)
  }

  const answers: Record<string, Verdict> = {}
  for (const [id, verdict] of Object.entries(isRecord(saved.answers) ? saved.answers : {})) {
    if (story.claims.some((claim) => claim.id === id) && VERDICTS.includes(verdict)) answers[id] = verdict as Verdict
  }

  return {
    begun: saved.begun === true,
    step: Math.min(Math.max(step, 0), story.steps.length - 1),
    journal,
    answers,
    note: typeof saved.note === 'string' ? saved.note.slice(0, NOTE_LIMIT) : '',
    ...parseCasework(saved),
  }
}

export const formatVisit = (visit: SavedVisit) =>
  JSON.stringify({
    version: VERSION,
    begun: visit.begun,
    step: visit.step,
    found: visit.journal.entries.map((entry) => entry.poiId),
    answers: visit.answers,
    note: visit.note,
    clues: visit.clues,
    placed: visit.placed,
    marks: visit.marks,
    filled: visit.filled,
    closed: visit.closed,
  })

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Storage may be missing, full or forbidden. The visit still works; it is only not remembered. */
export function readVisit(storage: Store | null, story: Story): SavedVisit {
  try {
    return parseVisit(storage?.getItem(keyFor(story)) ?? null, story)
  } catch {
    return EMPTY_VISIT
  }
}

export function writeVisit(storage: Store | null, story: Story, visit: SavedVisit) {
  try {
    storage?.setItem(keyFor(story), formatVisit(visit))
  } catch {
    // Not remembered this time.
  }
}

export function forgetVisit(storage: Store | null, story: Story) {
  try {
    storage?.removeItem(keyFor(story))
  } catch {
    // Nothing to forget.
  }
}
