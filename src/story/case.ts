import type { SourceId } from '../content/sources'

// DOCUMENTED CONTENT about real photographs. The rules in story/ilojo.ts apply:
// a clue says only what its sources show, and nobody is named or blamed.

export type Placement = 'changed' | 'same' | 'hidden'

export interface Clue {
  readonly id: string
  readonly name: string
  readonly text: string
  readonly sources: readonly SourceId[]
}

export interface Spot {
  readonly picture: SourceId
  /** Shares of the picture's width and height: left, top, right, bottom. */
  readonly box: readonly [number, number, number, number]
}

/** Something to look for on both days. Placing it rightly earns its clue. */
export interface Finding {
  readonly clue: Clue
  readonly ask: string
  readonly placement: Placement
  readonly before: Spot
  readonly after: Spot
  /** Where to look again, without giving the answer. */
  readonly again: string
}

export interface Sentence {
  readonly id: string
  readonly start: string
  readonly choices: readonly { readonly id: string; readonly text: string }[]
  readonly answer: string
  /** Any one of these clues supports it. */
  readonly because: readonly string[]
  readonly again: string
}

export const DAYS = {
  before: { label: '17 July 2016', pictures: ['C-10', 'C-11'] },
  after: { label: '1 August 2016', pictures: ['C-12', 'C-13'] },
} as const satisfies Record<string, { label: string; pictures: readonly SourceId[] }>

export const STOOD: Clue = {
  id: 'stood',
  name: 'The building in the street',
  text: 'On 1 August 2016 the building stood here, above a market and a row of minibuses.',
  sources: ['C-12'],
}

export const FINDINGS: readonly Finding[] = [
  {
    clue: {
      id: 'figure',
      name: 'The figure on the roofline',
      text: 'The same pale figure stood on the roofline on 17 July and on 1 August.',
      sources: ['C-11', 'C-12'],
    },
    ask: 'The pale figure on the roofline',
    placement: 'same',
    before: { picture: 'C-11', box: [0.29, 0.12, 0.37, 0.2] },
    after: { picture: 'C-12', box: [0.575, 0.02, 0.62, 0.09] },
    again: 'Look along the roofline on both days.',
  },
  {
    clue: {
      id: 'umbrellas',
      name: 'The market umbrellas',
      text: 'Market umbrellas stood along the front on 1 August. None can be seen in the two photographs of 17 July, where the ground at the foot of the wall is in view.',
      sources: ['C-10', 'C-11', 'C-12', 'C-13'],
    },
    ask: 'Market umbrellas along the front',
    placement: 'changed',
    before: { picture: 'C-10', box: [0, 0.7, 0.95, 1] },
    after: { picture: 'C-12', box: [0.28, 0.42, 0.88, 0.56] },
    again: 'Look at the ground at the foot of the wall on both days.',
  },
  {
    clue: {
      id: 'tape',
      name: 'The red and white tape',
      text: 'Red and white tape ran across the ground floor on 17 July. On 1 August the market hides that part of the wall.',
      sources: ['C-10', 'C-11', 'C-12', 'C-13'],
    },
    ask: 'Red and white tape across the ground floor',
    placement: 'hidden',
    before: { picture: 'C-11', box: [0, 0.71, 1, 0.78] },
    after: { picture: 'C-12', box: [0.28, 0.44, 0.95, 0.6] },
    again: 'Look at how much of the ground floor is in view on 1 August.',
  },
  {
    clue: {
      id: 'pane',
      name: 'The broken pane',
      text: 'The arch over the fourth window from the left had a broken pane on both days, broken in the same place.',
      sources: ['C-11', 'C-12'],
    },
    ask: 'A broken pane over the fourth window from the left',
    placement: 'same',
    before: { picture: 'C-11', box: [0.38, 0.34, 0.55, 0.41] },
    after: { picture: 'C-12', box: [0.612, 0.22, 0.688, 0.29] },
    again: 'Look at the arch over the first of the two open windows.',
  },
  {
    clue: {
      id: 'door',
      name: 'The wooden door',
      text: 'A wooden door stood shut under an arch on 17 July. On 1 August the market hides that part of the wall.',
      sources: ['C-11', 'C-12', 'C-13'],
    },
    ask: 'The wooden door on the ground floor',
    placement: 'hidden',
    before: { picture: 'C-11', box: [0.34, 0.63, 0.56, 0.98] },
    after: { picture: 'C-12', box: [0.52, 0.42, 0.78, 0.62] },
    again: 'Look at how much of the ground floor is in view on 1 August.',
  },
  {
    clue: {
      id: 'banners',
      name: 'The two banners',
      text: 'Two banners hung side by side on the balconies near the middle of the front on both days.',
      sources: ['C-11', 'C-12', 'C-13'],
    },
    ask: 'Two banners side by side on the balconies',
    placement: 'same',
    before: { picture: 'C-11', box: [0.2, 0.505, 0.53, 0.6] },
    after: { picture: 'C-12', box: [0.535, 0.365, 0.675, 0.44] },
    again: 'Look at the balconies near the middle of the front on both days.',
  },
]

export const CLUES: readonly Clue[] = [STOOD, ...FINDINGS.map((finding) => finding.clue)]

export const PAGE: readonly Sentence[] = [
  {
    id: 'standing',
    start: 'On 1 August 2016 the building',
    choices: [
      { id: 'stood', text: 'was still standing' },
      { id: 'gone', text: 'was already gone' },
      { id: 'unknown', text: 'may or may not have stood' },
    ],
    answer: 'stood',
    because: ['stood', 'figure', 'pane', 'banners'],
    again: 'Look again at a clue that shows the building itself on 1 August.',
  },
  {
    id: 'market',
    start: 'Between 17 July and 1 August, market umbrellas',
    choices: [
      { id: 'came', text: 'came to stand along the front' },
      { id: 'went', text: 'were taken away from the front' },
      { id: 'unknown', text: 'may or may not have come' },
    ],
    answer: 'came',
    because: ['umbrellas'],
    again: 'Look again at the ground at the foot of the wall on both days.',
  },
  {
    id: 'tape',
    start: 'By 1 August the red and white tape',
    choices: [
      { id: 'down', text: 'had been taken down' },
      { id: 'up', text: 'was still up' },
      { id: 'unknown', text: 'may or may not have been up' },
    ],
    answer: 'unknown',
    because: ['tape', 'door'],
    again: 'Look again at how much of the ground floor can be seen on 1 August.',
  },
]
