import { CLUES, FINDINGS, FINDS, LINES, PAPERS, PARTS, PROOFS, RESTS, SEALS, SHOWS_ONE, TRAILS, WHENS, type Page, type PartId, type Placement, type Question } from '../story/case'

export type Placed = Readonly<Record<string, Placement>>
/** An answer to each question, under its own id. */
export type Marks = Readonly<Record<string, string>>
/** What each sentence says, under its own id, and the clue it rests on, under `id.why`. */
export type Filled = Readonly<Record<string, string>>

export const whyKey = (sentence: string) => `${sentence}.why`

export const allPlaced = (placed: Placed) => FINDINGS.every(({ clue }) => placed[clue.id])
export const allMarked = (questions: readonly Question[], marks: Marks) => questions.every(({ id }) => marks[id])
export const allFilled = (page: Page, filled: Filled) => page.sentences.every(({ id }) => filled[id] && filled[whyKey(id)])

/** The first thing out of place, or nothing if they all hold. Never how many. */
export const misplaced = (placed: Placed) => FINDINGS.find(({ clue, placement }) => placed[clue.id] !== placement)
export const mismarked = (questions: readonly Question[], marks: Marks) => questions.find(({ id, answer }) => marks[id] !== answer)
export const unsupported = (page: Page, filled: Filled) =>
  page.sentences.find(({ id, answer, because }) => filled[id] !== answer || !because.includes(filled[whyKey(id)] ?? ''))

export const partOf = (id: PartId) => PARTS.find((part) => part.id === id)!
export const isDone = (id: PartId, clues: readonly string[]) => partOf(id).clues.every((clue) => clues.includes(clue.id))
export const nextPart = (clues: readonly string[]) => PARTS.find(({ id }) => !isDone(id, clues))
/** The first page that can be written and has not been. */
export const openPage = ({ clues, closed }: Pick<Casework, 'clues' | 'closed'>) =>
  PARTS.find(({ id, page }) => isDone(id, clues) && !closed.includes(page.id))?.page

export const QUESTIONS = FINDS.flatMap((find) => find.questions)

const WHEN = LINES.flatMap((line) => line.when ?? [])
const PROOF = LINES.map((line) => line.proof)
/** Closing the case, in order: what happened, then how it is known. Each is checked by itself. */
export const CLOSING = { dated: WHEN, case: [...WHEN, ...PROOF] } as const
export type ClosingStep = keyof typeof CLOSING
export const isClosed = (closed: readonly string[]) => closed.includes('case')

/** The years the papers leave open, as they have been marked so far. */
export function span(marks: Marks) {
  const from = PAPERS.findLast(({ id }) => marks[id] === 'apart')?.year
  const to = PAPERS.find(({ id }) => marks[id] === 'one')?.year
  return from && to && from < to ? { from, to } : null
}

const OPTIONS: ReadonlyMap<string, readonly string[]> = new Map(
  (
    [
      [TRAILS, RESTS],
      [PAPERS, SHOWS_ONE],
      [QUESTIONS, PROOFS],
      [WHEN, WHENS],
      [PROOF, SEALS],
    ] as const
  ).flatMap(([questions, options]) => questions.map((question) => [question.id, options.map((option) => option.id)] as const)),
)
const PLACEMENTS: readonly unknown[] = ['changed', 'same', 'hidden'] satisfies Placement[]
const entries = (value: unknown) => (typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.entries(value) : [])

export interface Casework {
  readonly clues: readonly string[]
  readonly placed: Placed
  readonly marks: Marks
  readonly filled: Filled
  /** The pages, and the steps of closing the case, that have been checked and hold up. */
  readonly closed: readonly string[]
}

export const NO_CASEWORK: Casework = { clues: [], placed: {}, marks: {}, filled: {}, closed: [] }

export const isStarted = ({ clues, placed }: Casework) => clues.length > 0 || Object.keys(placed).length > 0

/** Keeps only what the case still has. */
export function parseCasework(saved: Record<string, unknown>): Casework {
  const found: unknown[] = Array.isArray(saved.clues) ? saved.clues : []
  const clues = CLUES.map((clue) => clue.id).filter((id) => found.includes(id))
  const placed: Record<string, Placement> = {}
  for (const [id, placement] of entries(saved.placed))
    if (FINDINGS.some(({ clue }) => clue.id === id) && PLACEMENTS.includes(placement)) placed[id] = placement as Placement
  const marks: Record<string, string> = {}
  for (const [id, mark] of entries(saved.marks)) if (OPTIONS.get(id)?.includes(mark as string)) marks[id] = mark as string
  const filled: Record<string, string> = {}
  const given = new Map(entries(saved.filled))
  for (const { id, choices } of PARTS.flatMap((part) => part.page.sentences)) {
    const says = given.get(id)
    const why = given.get(whyKey(id))
    if (choices.some((choice) => choice.id === says)) filled[id] = says as string
    if (clues.includes(why as string)) filled[whyKey(id)] = why as string
  }
  // When there was one page, this was only true or false.
  const shut: unknown[] = saved.closed === true ? [PARTS[0]!.page.id] : Array.isArray(saved.closed) ? saved.closed : []
  const closed = PARTS.map((part) => part.page).filter((page) => shut.includes(page.id) && !unsupported(page, filled)).map((page) => page.id)
  const steps = nextPart(clues) ? [] : (Object.keys(CLOSING) as ClosingStep[]).filter((step) => shut.includes(step) && !mismarked(CLOSING[step], marks))
  return { clues, placed, marks, filled, closed: [...closed, ...steps] }
}
