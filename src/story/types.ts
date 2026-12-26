import type { SourceId } from '../content/sources'
import type { Cited, Inferred, Observed, Reported, SiteId, Unknown } from '../world/types'

// A story leads a visitor through one site: a question, then a handful of
// steps, then something to weigh. It is plain data, like the world, so that a
// second place needs a new file and not new screens.
//
// A story keeps two kinds of writing apart. `lead` guides: it says where to
// look and states no fact of its own. Everything that claims something is a
// statement, with its kind and its sources, and the integrity rules apply.

export type StoryStatement = Cited<Observed> | Cited<Inferred> | Reported | Unknown

/** Where the camera stands to look at the model. Angles in degrees, lengths in metres. */
export interface TableView {
  /** 0 looks straight at the front; negative moves round to the left. */
  readonly azimuth: number
  readonly elevation: number
  /** 1 fits the whole model; smaller is closer. */
  readonly zoom: number
  readonly target: readonly [x: number, y: number, z: number]
}

export interface Step {
  readonly id: string
  /** The part of the story this belongs to. Steps in a row may share one. */
  readonly part: string
  readonly title: string
  readonly lead: string
  /** What is on the table: the map of the country, an old plan, or the model. */
  readonly shows: 'atlas' | 'plan' | 'model'
  readonly view: TableView
  /** Where the dividing edge rests: 1 shows only the first day, 0 only the second. */
  readonly edge: number
  readonly statements?: readonly StoryStatement[]
  /** Points of interest and connections whose own statements are quoted in full. */
  readonly quotes?: readonly { readonly poi?: string; readonly connection?: string }[]
  /** Points of interest the visitor is invited to open. */
  readonly look?: readonly string[]
  /** Records laid out to be opened. */
  readonly records?: readonly SourceId[]
  readonly weighs?: boolean
  readonly next: string
  /** For a step laid out on a picture: what to do while there is no copy of it to show. */
  readonly withoutPicture?: Pick<Step, 'lead' | 'shows' | 'view'>
}

export type Verdict = 'seen' | 'reported' | 'unknown'

/** A sentence for the visitor to place, and why it belongs where it does. */
export interface Claim {
  readonly id: string
  readonly text: string
  readonly verdict: Verdict
  readonly why: string
  readonly sources: readonly SourceId[]
}

export interface Story {
  readonly site: SiteId
  readonly place: string
  readonly question: string
  readonly promise: string
  readonly minutes: number
  readonly opening: Pick<Step, 'view' | 'edge'>
  readonly steps: readonly [Step, ...Step[]]
  readonly claims: readonly Claim[]
  /** Asked at the end. It has no right answer and is never sent anywhere. */
  readonly openQuestion: string
}
