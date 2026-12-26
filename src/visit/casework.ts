import { CLUES, FINDINGS, PAGE, type Placement } from '../story/case'

export type Placed = Readonly<Record<string, Placement>>
/** What each sentence says, under its own id, and the clue it rests on, under `id.why`. */
export type Filled = Readonly<Record<string, string>>

export const whyKey = (sentence: string) => `${sentence}.why`

export const allPlaced = (placed: Placed) => FINDINGS.every(({ clue }) => placed[clue.id])
export const allFilled = (filled: Filled) => PAGE.every(({ id }) => filled[id] && filled[whyKey(id)])

/** The first thing out of place, or nothing if they all hold. Never how many. */
export const misplaced = (placed: Placed) => FINDINGS.find(({ clue, placement }) => placed[clue.id] !== placement)
export const unsupported = (filled: Filled) =>
  PAGE.find(({ id, answer, because }) => filled[id] !== answer || !because.includes(filled[whyKey(id)] ?? ''))

export const sorted = (clues: readonly string[]) => FINDINGS.every(({ clue }) => clues.includes(clue.id))

const PLACEMENTS: readonly unknown[] = ['changed', 'same', 'hidden'] satisfies Placement[]
const entries = (value: unknown) => (typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.entries(value) : [])

export interface Casework {
  readonly clues: readonly string[]
  readonly placed: Placed
  readonly filled: Filled
  /** True once the page has been checked and holds up. */
  readonly closed: boolean
}

export const NO_CASEWORK: Casework = { clues: [], placed: {}, filled: {}, closed: false }

export const isStarted = ({ clues, placed }: Casework) => clues.length > 0 || Object.keys(placed).length > 0

/** Keeps only what the case still has. */
export function parseCasework(saved: Record<string, unknown>): Casework {
  const found: unknown[] = Array.isArray(saved.clues) ? saved.clues : []
  const clues = CLUES.map((clue) => clue.id).filter((id) => found.includes(id))
  const placed: Record<string, Placement> = {}
  for (const [id, placement] of entries(saved.placed))
    if (FINDINGS.some(({ clue }) => clue.id === id) && PLACEMENTS.includes(placement)) placed[id] = placement as Placement
  const filled: Record<string, string> = {}
  const given = new Map(entries(saved.filled))
  for (const { id, choices } of PAGE) {
    const says = given.get(id)
    const why = given.get(whyKey(id))
    if (choices.some((choice) => choice.id === says)) filled[id] = says as string
    if (clues.includes(why as string)) filled[whyKey(id)] = why as string
  }
  return { clues, placed, filled, closed: saved.closed === true && !unsupported(filled) }
}
