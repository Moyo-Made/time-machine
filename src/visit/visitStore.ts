import { create } from 'zustand'
import { pictureOf } from '../content/pictures'
import { CLUES, PARTS, STOOD, type PartId, type Placement } from '../story/case'
import { MATCH } from '../story/match'
import { CLOSING, isStarted, mismarked, NO_CASEWORK, unsupported, type Casework, type ClosingStep } from './casework'
import { edgeAt, stage } from './stage/stage'
import type { SourceId } from '../content/sources'
import { findPoi } from '../discovery/catalogue'
import { EMPTY_JOURNAL, inspect } from '../discovery/journal'
import { SITE_OF, WORLDS, type EraId } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import { STORIES } from '../story/stories'
import type { Step, Verdict } from '../story/types'
import { forgetVisit, NOTE_LIMIT, readVisit, writeVisit } from './saved'

export const STORY = STORIES[0]
const eras = SITE_OF[findEra()].eras
/** The two days the dividing edge runs between, in order. */
export const FIRST_DAY: EraId = eras[0].id
export const SECOND_DAY: EraId = eras[1].id

function findEra(): EraId {
  const era = (Object.keys(SITE_OF) as EraId[]).find((id) => SITE_OF[id].id === STORY.site)
  if (!era) throw new Error(`No site for the story of ${STORY.site}`)
  return era
}

/** What is open for reading. One thing at a time. */
export type Sheet =
  | { readonly kind: 'poi'; readonly id: string }
  | { readonly kind: 'source'; readonly id: SourceId }
  | { readonly kind: 'record' }
  | { readonly kind: 'help' }

interface VisitState extends Casework {
  begun: boolean
  step: number
  place: 'table' | 'street'
  /** True while the camera is on its way between the two. */
  travelling: boolean
  /** Where the dividing edge is at the table: 1 shows only the first day, 0 only the second. */
  edge: number
  sheet: Sheet | null
  /** What was open before a source was opened from it, so that closing goes back. */
  under: Sheet | null
  /** The part of the case being played, over everything else. */
  part: PartId | 'close' | null
  /** Whether the case file is open. */
  file: boolean
  /** Looking for where the photograph was taken from, then for what the model leaves out of it. */
  match: 'seeking' | 'found' | null
  /** The photograph the camera is lined up with, if any. */
  lineUp: SourceId | null
  answers: Readonly<Record<string, Verdict>>
  note: string
  /** True while the mouse is captured, on the street. */
  mouseHeld: boolean
  begin: () => void
  startMatch: () => void
  settleMatch: () => void
  leaveMatch: (to: 'changed' | 'story') => void
  startPart: (part: PartId | 'close') => void
  putIn: (finding: string, placement: Placement) => void
  mark: (question: string, answer: string) => void
  earn: (clues: readonly string[]) => void
  openFile: () => void
  closeFile: () => void
  fill: (key: string, value: string) => void
  closePage: (page: string) => void
  settle: (step: ClosingStep) => void
  /** Leaves the case for the story. */
  toStory: () => void
  goTo: (step: number) => void
  goDown: () => void
  goUp: () => void
  arrived: () => void
  setEdge: (edge: number) => void
  openPoi: (id: string) => void
  open: (sheet: Sheet) => void
  close: () => void
  setLineUp: (id: SourceId | null) => void
  answer: (claim: string, verdict: Verdict) => void
  setNote: (note: string) => void
  setMouseHeld: (held: boolean) => void
  startOver: () => void
}

const storage = typeof localStorage === 'undefined' ? null : localStorage
const saved = readVisit(storage, STORY)

export const useVisitStore = create<VisitState>()((set, get) => ({
  begun: false,
  step: saved.step,
  place: 'table',
  travelling: false,
  edge: STORY.opening.edge,
  sheet: null,
  under: null,
  part: null,
  file: false,
  match: null,
  clues: saved.clues,
  placed: saved.placed,
  marks: saved.marks,
  filled: saved.filled,
  closed: saved.closed,
  lineUp: null,
  answers: saved.answers,
  note: saved.note,
  mouseHeld: false,

  begin: () => {
    // The click that begins is also what lets the browser play sound.
    useGameStore.setState({ listening: true })
    set((state) => ({ begun: true, edge: STORY.steps[state.step]!.edge }))
  },
  startMatch: () => {
    // The photograph shows the building standing.
    useGameStore.setState({ listening: true, evidenceView: false })
    useGameStore.getState().setEra(FIRST_DAY)
    set({ match: 'seeking', place: 'street', travelling: true, sheet: null, under: null, lineUp: null })
  },
  settleMatch: () => {
    if (get().match !== 'seeking') return
    set({ match: 'found', lineUp: MATCH.picture })
    get().earn([STOOD.id])
  },
  leaveMatch: (to) => {
    if (!get().match) return
    // The table is a different picture altogether, so it is cut to and not travelled to.
    stage.down = 0
    stage.lined = 0
    set({ match: null, place: 'table', travelling: false, lineUp: null })
    if (to === 'story') get().begin()
    else get().startPart('changed')
  },
  startPart: (part) => {
    if (part === get().part) return set({ file: false })
    set({ part, file: false })
    if (part !== 'weeks') return
    // This one is played on the model, seen from the table and starting on the first day.
    useGameStore.setState({ listening: true, evidenceView: false })
    stage.down = stage.lined = 0
    set({ place: 'table', travelling: false, sheet: null, under: null, lineUp: null, edge: 1 })
  },
  putIn: (finding, placement) => set((state) => ({ placed: { ...state.placed, [finding]: placement } })),
  mark: (question, answer) => set((state) => ({ marks: { ...state.marks, [question]: answer } })),
  earn: (found) => {
    const clues = CLUES.map((clue) => clue.id).filter((id) => found.includes(id) || get().clues.includes(id))
    const added = clues.length - get().clues.length
    if (added === 0) return
    set({ clues })
    if (get().match) useGameStore.getState().showNotice('One clue added to the case file')
  },
  openFile: () => set({ file: true }),
  closeFile: () => set({ file: false }),
  fill: (key, value) => set((state) => ({ filled: { ...state.filled, [key]: value } })),
  closePage: (id) => {
    const page = PARTS.find((part) => part.page.id === id)?.page
    if (page && !unsupported(page, get().filled) && !get().closed.includes(id)) set({ closed: [...get().closed, id] })
  },
  settle: (step) => {
    if (!mismarked(CLOSING[step], get().marks) && !get().closed.includes(step)) set({ closed: [...get().closed, step] })
  },
  toStory: () => {
    if (get().part === 'weeks') set({ edge: STORY.steps[get().step]!.edge })
    set({ part: null, file: false })
    if (!get().begun) get().begin()
  },
  goTo: (step) => {
    const next = STORY.steps[step]
    if (next) set({ step, edge: next.edge, sheet: null, under: null, lineUp: null, place: 'table', travelling: get().place === 'street' })
  },
  goDown: () => {
    if (get().place === 'street') return
    useGameStore.getState().setEra(get().edge >= 0.5 ? FIRST_DAY : SECOND_DAY)
    set({ place: 'street', travelling: true, sheet: null, under: null, lineUp: null })
  },
  goUp: () => {
    if (get().place === 'table') return
    set({
      place: 'table',
      travelling: true,
      sheet: null,
      under: null,
      edge: useGameStore.getState().era === FIRST_DAY ? 1 : 0,
    })
  },
  arrived: () => set({ travelling: false }),
  setEdge: (edge) => set({ edge: Math.min(1, Math.max(0, edge)) }),
  openPoi: (id) => {
    const found = findPoi(id)
    if (!found) return
    const game = useGameStore.getState()
    const { journal } = inspect(game.journal, found.era, id, WORLDS[found.era].pointsOfInterest)
    if (journal !== game.journal) game.recordInspection(journal, null)
    // At the table, bring the thing itself out from behind the edge.
    const x = edgeAt(get().edge)
    const hidden = found.era === FIRST_DAY ? found.poi.marker.x > x : found.poi.marker.x < x
    const edge = get().place === 'table' && hidden ? (found.era === FIRST_DAY ? 1 : 0) : get().edge
    set({ sheet: { kind: 'poi', id }, under: null, lineUp: null, edge })
  },
  open: (sheet) =>
    set((state) => ({
      sheet,
      under: sheet.kind === 'source' && state.sheet && state.sheet.kind !== 'source' ? state.sheet : null,
      lineUp: null,
    })),
  close: () => set((state) => ({ sheet: state.under, under: null, lineUp: null })),
  setLineUp: (lineUp) => set({ lineUp }),
  answer: (claim, verdict) => set((state) => ({ answers: { ...state.answers, [claim]: verdict } })),
  setNote: (note) => set({ note: note.slice(0, NOTE_LIMIT) }),
  setMouseHeld: (mouseHeld) => set({ mouseHeld }),
  startOver: () => {
    useGameStore.setState({ journal: EMPTY_JOURNAL })
    set({
      begun: false,
      step: 0,
      place: 'table',
      edge: STORY.opening.edge,
      sheet: null,
      under: null,
      ...NO_CASEWORK,
      part: null,
      file: false,
      match: null,
      lineUp: null,
      answers: {},
      note: '',
    })
    forgetVisit(storage, STORY)
  },
}))

/** Whether the model stands on the yellow of the opening and the case, and not on the story's dark table. */
export const onPoster = () => {
  const { begun, part } = useVisitStore.getState()
  return !begun || part === 'weeks'
}

const hasPlan = pictureOf('M-1913') !== undefined

/** A step as it can be shown with the pictures there are. */
export function stepAt(index: number): Step {
  const step = STORY.steps[index]!
  return step.withoutPicture && !hasPlan ? { ...step, ...step.withoutPicture } : step
}

/** What was left on this device by an earlier visit. */
export const savedVisit = () => readVisit(storage, STORY)

const CASEWORK = ['clues', 'placed', 'marks', 'filled', 'closed'] as const

/** Restores the journal, then keeps the device's copy in step. Returns the function that stops it. */
export function rememberVisit() {
  useGameStore.setState({ journal: readVisit(storage, STORY).journal })

  const write = () => {
    const { begun, step, answers, note, clues, placed, marks, filled, closed } = useVisitStore.getState()
    const casework = { clues, placed, marks, filled, closed }
    if (begun || isStarted(casework)) writeVisit(storage, STORY, { begun: begun || savedVisit().begun, step, answers, note, ...casework, journal: useGameStore.getState().journal })
  }
  const stops = [
    useVisitStore.subscribe((now, before) => {
      if (now.begun !== before.begun || now.step !== before.step || now.answers !== before.answers || now.note !== before.note || CASEWORK.some((key) => now[key] !== before[key])) write()
    }),
    useGameStore.subscribe((now, before) => {
      if (now.journal !== before.journal) write()
    }),
  ]
  return () => stops.forEach((stop) => stop())
}
