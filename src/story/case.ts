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

/** Something the visitor answers. Answers are checked together with others, never alone. */
export interface Question {
  readonly id: string
  readonly ask: string
  readonly answer: string
  /** Where to look again, without giving the answer. */
  readonly again: string
}

/** A date people give, followed back to where it stops. Judged by what is found there. */
export interface Trail extends Question {
  readonly year: number
  readonly label: string
  readonly links: readonly string[]
  readonly clue: Clue
}

/** A dated paper. Each one either shows a single building or does not yet. */
export interface Paper extends Question {
  readonly year: number
  readonly text: string
}

/** Something to find on the model, with what the records say of it and what to make of that. */
export interface Find {
  readonly poi: string
  readonly name: string
  readonly records: readonly { readonly from: string; readonly says: string }[]
  readonly picture?: SourceId
  readonly questions: readonly Question[]
}

export type PartId = 'changed' | 'age' | 'weeks'

export interface Page {
  readonly id: string
  readonly title: string
  readonly sentences: readonly Sentence[]
  readonly close: string
}

export interface Part {
  readonly id: PartId
  readonly title: string
  /** What it earns. The part is done once they are all in the file. */
  readonly clues: readonly Clue[]
  readonly page: Page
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

// How old was it? ------------------------------------------------------------
// From notes on pages 22 to 28 and 38 of the thesis, in docs/research. The
// papers themselves have not been seen for this project.

export const RESTS = [
  { id: 'papers', text: 'Papers from the time' },
  { id: 'word', text: 'One person’s word' },
  { id: 'nothing', text: 'Nothing we can check' },
] as const

export const TRAILS: readonly Trail[] = [
  {
    id: 'd1846',
    year: 1846,
    label: '1846',
    ask: '1846',
    links: [
      'A doctoral thesis of 1994 gives this date. Another thesis, of 2017, repeats it.',
      'The 1994 thesis had it from two interviews.',
      'Both interviews were with the same person, from a family that later owned the building.',
    ],
    answer: 'word',
    again: 'Look at how many people the interviews were with.',
    clue: {
      id: 'interview',
      name: 'Where 1846 comes from',
      text: 'The date 1846 goes back to interviews with one person, a 2021 thesis found.',
      sources: ['T-thesis'],
    },
  },
  {
    id: 'd1855',
    year: 1855,
    label: '1855',
    ask: '1855',
    links: [
      'Press reports called the building 161 years old, which is the same date.',
      'It seems to come from Wikipedia, which named a 2002 book on tourism.',
      'The author of the 2021 thesis looked for that book and could not find it.',
    ],
    answer: 'nothing',
    again: 'Look at what happened when someone went to find the book.',
    clue: {
      id: 'book',
      name: 'Where 1855 comes from',
      text: 'The date 1855 seems to go back to a book that the author of a 2021 thesis could not find.',
      sources: ['T-thesis'],
    },
  },
  {
    id: 'd1880',
    year: 1880,
    label: 'About 1880',
    ask: 'About 1880',
    links: ['A book of photographs published in 2015 gives this date.', 'The book does not say where the date comes from.'],
    answer: 'nothing',
    again: 'Look at what the book of photographs says about its own date.',
    clue: {
      id: 'unsaid',
      name: 'Where “about 1880” comes from',
      text: 'The date “about 1880” is in a book of 2015 that gives no reason for it, a 2021 thesis found.',
      sources: ['T-thesis'],
    },
  },
]

export const SHOWS_ONE = [
  { id: 'apart', text: 'Not one building yet' },
  { id: 'one', text: 'One building' },
] as const

export const PAPERS: readonly Paper[] = [
  {
    id: 'p1890',
    year: 1890,
    ask: '1890',
    text: 'A trader buys a plot on the square. It covers only part of the ground the building later stood on.',
    answer: 'apart',
    again: 'Look at how much of the ground the first plot covers.',
  },
  {
    id: 'p1895',
    year: 1895,
    ask: '1895',
    text: 'Someone else buys the plot next to it, at the corner. The sketch shows a house with a yard behind.',
    answer: 'apart',
    again: 'Look at who holds each of the two plots in 1895.',
  },
  {
    id: 'p1897',
    year: 1897,
    ask: '1897',
    text: 'The two sides agree who will look after the wall between their plots. The sketch marks a storey house on each.',
    answer: 'apart',
    again: 'Look at how many houses are marked in 1897.',
  },
  {
    id: 'p1903',
    year: 1903,
    ask: '1903',
    text: 'The owner of the first plot buys the second, so all the ground is in the same hands. The sketch still shows the yard.',
    answer: 'apart',
    again: 'Owning all the ground is one thing. Look at what each sketch still shows on it.',
  },
  {
    id: 'p1914',
    year: 1914,
    ask: '1914',
    text: 'All of it is sold together. The sketch shows a single built outline, and no yard.',
    answer: 'one',
    again: 'Look at what the last sketch no longer shows.',
  },
]

export const DEEDS: Clue = {
  id: 'deeds',
  name: 'The land papers',
  text: 'A paper of 1903 still shows a yard on the plot. One of 1914 shows a single built outline. From these a 2021 thesis concludes that the building as a whole was made between those years. It says that whether the joining began before 1903 may never be known.',
  sources: ['T-thesis', 'T-deeds'],
}

// Seven weeks -----------------------------------------------------------------
// What the records say of each thing is taken from the reviewed statements in
// world/ilojo/pointsOfInterest.ts and connections.ts.

export const PROOFS = [
  { id: 'shown', text: 'The photographs show it' },
  { id: 'told', text: 'Someone reports it' },
  { id: 'unknown', text: 'We cannot tell' },
] as const

const TEN = 'Ten photographs, 18 September'
const ACCOUNT = 'The account published with them'

export const FINDS: readonly Find[] = [
  {
    poi: 'front',
    name: 'The building',
    picture: 'C-12',
    records: [{ from: 'Two photographs, 1 August', says: 'A two-storey building stands here, above the market.' }],
    questions: [
      {
        id: 'q-stood',
        ask: 'The building was standing on 1 August.',
        answer: 'shown',
        again: 'Look at the photograph of 1 August again.',
      },
    ],
  },
  {
    poi: 'rubble',
    name: 'The cleared plot',
    records: [
      { from: TEN, says: 'No building stands on the plot. Broken brick, earth, timber and sheet metal cover it.' },
      { from: 'The account published with them, and a 2021 thesis', says: 'The building was demolished on 11 September.' },
    ],
    questions: [
      {
        id: 'q-gone',
        ask: 'The building was gone by 18 September.',
        answer: 'shown',
        again: 'Ask what a photograph of the plot shows by itself, before anyone explains it.',
      },
      {
        id: 'q-day',
        ask: 'It came down on 11 September.',
        answer: 'told',
        again: 'Check whether any photograph here was taken on 11 September.',
      },
    ],
  },
  {
    poi: 'fence',
    name: 'The fence',
    records: [
      { from: TEN, says: 'A fence of metal sheets stands along part of the plot’s edge. Loose sheets lie beside it.' },
      { from: ACCOUNT, says: 'The fence was put up after the building came down, and was being taken down that afternoon.' },
    ],
    questions: [
      {
        id: 'q-fence',
        ask: 'The fence went up after the building came down.',
        answer: 'told',
        again: 'A photograph shows that a fence is there. Ask how we know when it was put up.',
      },
    ],
  },
  {
    poi: 'signboard',
    name: 'The signboard',
    records: [
      { from: TEN, says: 'A green board on two posts stands in the rubble. Its heading reads “Lagos State Government”. The rest is too small to read.' },
      { from: ACCOUNT, says: 'The board was put up that afternoon, and asserts the state’s claim to the plot.' },
      { from: 'All the records here', says: 'They disagree about who was responsible for the demolition.' },
    ],
    questions: [
      {
        id: 'q-who',
        ask: 'Who was responsible for the demolition.',
        answer: 'unknown',
        again: 'The board went up a week after the building came down. Ask what a later board can prove.',
      },
    ],
  },
]

export const WEEKS_CLUES: readonly Clue[] = [
  {
    id: 'gone',
    name: 'The cleared plot',
    text: 'Photographs of 18 September 2016 show no building on the plot, only broken brick, earth, timber and sheet metal.',
    sources: ['W-2016'],
  },
  {
    id: 'day',
    name: 'The day it came down',
    text: 'An account of 18 September 2016 and a 2021 thesis both give 11 September as the day of the demolition. No photograph here shows it.',
    sources: ['W-2016', 'T-thesis'],
  },
  {
    id: 'fence',
    name: 'The fence',
    text: 'A metal fence stood along part of the plot on 18 September. The account of that day says it was put up after the building came down.',
    sources: ['W-2016'],
  },
  {
    id: 'board',
    name: 'The signboard',
    text: 'A green board headed “Lagos State Government” stood in the rubble on 18 September. It does not settle who was responsible for the demolition. The records disagree.',
    sources: ['W-2016', 'T-thesis'],
  },
]

// The parts, and the page each one lets the visitor write --------------------

export const PARTS: readonly Part[] = [
  {
    id: 'changed',
    title: 'What changed?',
    clues: FINDINGS.map((finding) => finding.clue),
    page: {
      id: 'first',
      title: 'Page one: the last weeks',
      close: 'Three things about those two weeks, and how you know each one. One of them is that you cannot know.',
      sentences: [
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
      ],
    },
  },
  {
    id: 'age',
    title: 'How old was it?',
    clues: [...TRAILS.map((trail) => trail.clue), DEEDS],
    page: {
      id: 'second',
      title: 'Page two: its age',
      close: 'No year, only a span of eleven years. That is less exact than 1855, and better founded.',
      sentences: [
        {
          id: 'made',
          start: 'As one building, it was made',
          choices: [
            { id: 'y1855', text: 'in 1855' },
            { id: 'y1880', text: 'in about 1880' },
            { id: 'between', text: 'between 1903 and 1914' },
          ],
          answer: 'between',
          because: ['deeds'],
          again: 'Look again at which clue comes from papers of the time.',
        },
        {
          id: 'rests',
          start: 'The date 1855 rests on',
          choices: [
            { id: 'papers', text: 'papers from the time' },
            { id: 'word', text: 'one person’s word' },
            { id: 'nothing', text: 'nothing we can check' },
          ],
          answer: 'nothing',
          because: ['book'],
          again: 'Look again at where the date 1855 seems to come from.',
        },
        {
          id: 'joining',
          start: 'The joining of the two houses',
          choices: [
            { id: 'y1897', text: 'had begun by 1897' },
            { id: 'y1903', text: 'began in 1903' },
            { id: 'unknown', text: 'may have begun before 1903, or not' },
          ],
          answer: 'unknown',
          because: ['deeds'],
          again: 'Look again at the last line of the clue about the land papers.',
        },
      ],
    },
  },
  {
    id: 'weeks',
    title: 'Seven weeks',
    clues: WEEKS_CLUES,
    page: {
      id: 'third',
      title: 'Page three: seven weeks',
      close: 'One thing seen, one thing reported, and one thing the records do not settle. A good record keeps the three apart.',
      sentences: [
        {
          id: 'down',
          start: 'Between 1 August and 18 September, the building',
          choices: [
            { id: 'came', text: 'came down' },
            { id: 'stayed', text: 'was still standing' },
            { id: 'unknown', text: 'may or may not have come down' },
          ],
          answer: 'came',
          because: ['gone'],
          again: 'Look again for a clue that shows the plot itself on 18 September.',
        },
        {
          id: 'date',
          start: 'That it was on 11 September is',
          choices: [
            { id: 'shown', text: 'shown in a photograph' },
            { id: 'told', text: 'reported by two records' },
            { id: 'guess', text: 'a guess' },
          ],
          answer: 'told',
          because: ['day'],
          again: 'Look again at the clue about the day itself.',
        },
        {
          id: 'who',
          start: 'Who was responsible is',
          choices: [
            { id: 'board', text: 'settled by the signboard' },
            { id: 'photos', text: 'settled by the photographs' },
            { id: 'unknown', text: 'not settled by these records' },
          ],
          answer: 'unknown',
          because: ['board'],
          again: 'Look again at what the signboard can and cannot prove.',
        },
      ],
    },
  },
]

export const CLUES: readonly Clue[] = [STOOD, ...PARTS.flatMap((part) => part.clues)]

// Close the case ---------------------------------------------------------------
// Each line restates clues already in the file. It adds nothing of its own.

export const WHENS = [
  { id: 'july', text: 'on 17 July 2016' },
  { id: 'y1855', text: 'in 1855' },
  { id: 'september', text: 'on 18 September 2016' },
  { id: 'between', text: 'between 1903 and 1914' },
  { id: 'august', text: 'on 1 August 2016' },
  { id: 'y1880', text: 'in about 1880' },
  { id: 'eleventh', text: 'on 11 September 2016' },
] as const

export const SEALS = [
  { id: 'shown', text: 'Seen', means: 'a photograph shows it' },
  { id: 'told', text: 'Reported', means: 'someone says so' },
  { id: 'unknown', text: 'Not known', means: 'the records do not settle it' },
] as const

export interface Line {
  readonly id: string
  readonly text: string
  /** A line with no date is one that no date can finish. */
  readonly when?: Question
  readonly proof: Question
  /** Clues already in the file that it restates. */
  readonly clues: readonly string[]
  /** Those of the clues' records that this line rests on. */
  readonly sources: readonly SourceId[]
}

const line = (id: string, text: string, when: readonly [answer: string, again: string] | null, proof: readonly [answer: string, again: string], clues: readonly string[], sources: readonly SourceId[]): Line => ({
  id,
  text,
  ...(when && { when: { id: `${id}-when`, ask: text, answer: when[0], again: when[1] } }),
  proof: { id: `${id}-proof`, ask: text, answer: proof[0], again: proof[1] },
  clues,
  sources,
})

export const LINES: readonly Line[] = [
  line(
    'c-made',
    'The building as a whole was made',
    ['between', 'Look again at the dates people give for its age, and at which of them rests on papers.'],
    ['told', 'Nobody photographed it being made. Ask where its dates come from.'],
    ['deeds'],
    ['T-thesis', 'T-deeds'],
  ),
  line(
    'c-tape',
    'Red and white tape ran across its ground floor',
    ['july', 'Look again for the day when the ground floor could be seen.'],
    ['shown', 'Look again at the two photographs of 17 July.'],
    ['tape'],
    ['C-10', 'C-11'],
  ),
  line(
    'c-market',
    'A market stood in front and hid its ground floor',
    ['august', 'Look again for the day when umbrellas stood along the front.'],
    ['shown', 'Look again at the photographs with the umbrellas in them.'],
    ['umbrellas', 'tape'],
    ['C-12', 'C-13'],
  ),
  line('c-still', 'Whether the tape was still there behind the market', null, ['unknown', 'Look again at what the market hides.'], ['tape'], ['C-12', 'C-13']),
  line(
    'c-down',
    'It was demolished',
    ['eleventh', 'Look again at the clue about the day it came down.'],
    ['told', 'Ask whether any photograph here shows the building coming down.'],
    ['day'],
    ['W-2016', 'T-thesis'],
  ),
  line(
    'c-gone',
    'No building stood on the plot, only broken brick, earth, timber and sheet metal',
    ['september', 'Look again for the day of the ten photographs of the plot.'],
    ['shown', 'Look again at what the ten photographs of the plot show by themselves.'],
    ['gone'],
    ['W-2016'],
  ),
  line('c-who', 'Who was responsible for the demolition', null, ['unknown', 'Look again at what the signboard can and cannot prove.'], ['board'], ['W-2016', 'T-thesis']),
]
