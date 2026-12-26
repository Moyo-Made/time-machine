import { create } from 'zustand'
import { pictureOf } from '../content/pictures'
import { MATCH } from '../story/match'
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

interface VisitState {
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
  leaveMatch: () => void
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
  match: null,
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
    if (get().match === 'seeking') set({ match: 'found', lineUp: MATCH.picture })
  },
  leaveMatch: () => {
    if (!get().match) return
    // The table is a different picture altogether, so it is cut to and not travelled to.
    stage.down = 0
    stage.lined = 0
    set({ match: null, place: 'table', travelling: false, lineUp: null })
    get().begin()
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
      match: null,
      lineUp: null,
      answers: {},
      note: '',
    })
    forgetVisit(storage, STORY)
  },
}))

const hasPlan = pictureOf('M-1913') !== undefined

/** A step as it can be shown with the pictures there are. */
export function stepAt(index: number): Step {
  const step = STORY.steps[index]!
  return step.withoutPicture && !hasPlan ? { ...step, ...step.withoutPicture } : step
}

/** Whether there is an earlier visit to go back to. */
export const hasSavedVisit = () => readVisit(storage, STORY).begun

/** Restores the journal, then keeps the device's copy in step. Returns the function that stops it. */
export function rememberVisit() {
  useGameStore.setState({ journal: readVisit(storage, STORY).journal })

  const write = () => {
    const { begun, step, answers, note } = useVisitStore.getState()
    if (begun) writeVisit(storage, STORY, { begun, step, answers, note, journal: useGameStore.getState().journal })
  }
  const stops = [
    useVisitStore.subscribe((now, before) => {
      if (now.begun !== before.begun || now.step !== before.step || now.answers !== before.answers || now.note !== before.note) write()
    }),
    useGameStore.subscribe((now, before) => {
      if (now.journal !== before.journal) write()
    }),
  ]
  return () => stops.forEach((stop) => stop())
}
