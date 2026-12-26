import type { Story } from './types'

// DOCUMENTED CONTENT about a real place. The rules in
// world/ilojo/pointsOfInterest.ts apply: nobody is named, nothing says who did
// anything or why, and a reported statement names the source that reports it.

export const ilojoStory: Story = {
  site: 'ilojo-bar',
  place: 'Tinubu Square, Lagos',
  question: 'What happened to Ilojo Bar, and how do we know?',
  promise:
    'One corner of Lagos, rebuilt as it stood on two days in 2016. Look at both, open the records behind them, and decide how much they can tell you.',
  minutes: 10,
  opening: { view: { azimuth: -34, elevation: 24, zoom: 0.92, target: [0, 2, -3] }, edge: 0.52 },
  steps: [
    {
      id: 'country',
      part: 'The place',
      title: 'One corner of one city',
      lead: 'The lit point on the coast is Lagos. It is the only place rebuilt here so far, so the rest of the country is an outline and its two great rivers.',
      shows: 'atlas',
      view: { azimuth: -14, elevation: 50, zoom: 1, target: [0, 0, 0] },
      edge: 1,
      next: 'Go down to Tinubu Square',
    },
    {
      id: 'plan',
      part: 'The place',
      title: 'A name on an old plan',
      lead: 'Find the ringed word on the plan. This is the corner you are about to visit.',
      shows: 'plan',
      view: { azimuth: 0, elevation: 62, zoom: 1, target: [0, 0, 0] },
      edge: 1,
      statements: [
        {
          kind: 'observed',
          text: 'A survey plan of Lagos, revised to January 1913, prints the name Fernandez at the inland point of Tinubu Square.',
          sources: ['M-1913'],
        },
        {
          kind: 'unknown',
          text: 'Whether the building in the photographs is the one that stood here then. The plan prints a name and draws no outline for it.',
        },
      ],
      withoutPicture: {
        lead: 'An old survey plan puts a name to the corner you are about to visit. The link to it leads to the plan itself.',
        shows: 'atlas',
        view: { azimuth: -14, elevation: 44, zoom: 0.45, target: [-11, 0, 8] },
      },
      next: 'See the corner on 1 August 2016',
    },
    {
      id: 'world',
      part: 'The world',
      title: '1 August 2016',
      lead: 'This is the corner as the records of that day show it. Open a yellow marker to see what is known about it, or go down and walk the street.',
      shows: 'model',
      view: { azimuth: -30, elevation: 20, zoom: 0.86, target: [0, 3, 0] },
      edge: 1,
      look: ['front', 'market', 'figure'],
      next: 'Look closer at the front',
    },
    {
      id: 'arches',
      part: 'The discovery',
      title: 'The arches do not match',
      lead: 'Look along the upper floor. Compare the three openings on the left with the three on the right.',
      shows: 'model',
      view: { azimuth: 0, elevation: 9, zoom: 0.5, target: [0, 5.6, 0] },
      edge: 1,
      quotes: [{ poi: 'bays' }, { connection: 'two-parts' }],
      look: ['bays'],
      next: 'See the records themselves',
    },
    {
      id: 'records',
      part: 'The evidence',
      title: 'What each record can tell you',
      lead: 'Open any of them. The photographs are shown as they were taken. Some records may not be shown here, and those say where you can see them.',
      shows: 'model',
      view: { azimuth: -24, elevation: 16, zoom: 0.8, target: [0, 4, 0] },
      edge: 1,
      statements: [
        {
          kind: 'reported',
          text: 'A 2021 Leiden University thesis traced three dates often given for the building, 1846, 1855 and about 1880. It found one resting on interviews with one person, one on a book its author could not find, and one on no stated basis.',
          sources: ['T-thesis'],
        },
        {
          kind: 'reported',
          text: 'The same thesis went to the land deeds instead, and concludes that the building as it was later known was made between 1903 and 1914.',
          sources: ['T-thesis'],
        },
        { kind: 'unknown', text: 'Who designed the building. No record of it was found.' },
      ],
      records: ['C-12', 'C-13', 'C-10', 'C-11', 'C-05', 'C-06', 'C-01', 'C-02', 'M-1913', 'W-2016', 'N-9138069e', 'T-thesis', 'T-deeds'],
      next: 'See what changed',
    },
    {
      id: 'change',
      part: 'The connection',
      title: 'Seven weeks apart',
      lead: 'Drag the yellow edge across the plot. To its left is 1 August 2016. To its right is the same ground on 18 September.',
      shows: 'model',
      view: { azimuth: -26, elevation: 24, zoom: 0.88, target: [0, 2, -3] },
      edge: 0.5,
      quotes: [{ connection: 'plot-changed' }],
      statements: [
        {
          kind: 'reported',
          text: 'The thesis reports that a notice in the official gazette of 5 April 1956 declared the building a monument, and gives its reference as Legal Notice 31 of that year.',
          sources: ['T-thesis'],
        },
        {
          kind: 'inferred',
          text: 'If the dates in the thesis are right, the plot was cleared sixty years after the building was declared a monument.',
          sources: ['T-thesis', 'W-2016'],
        },
      ],
      look: ['rubble', 'fence', 'signboard'],
      next: 'Weigh what you have seen',
    },
    {
      id: 'weigh',
      part: 'Looking back',
      title: 'How do we know?',
      lead: 'Three sentences about this corner. Put each one where you think it belongs.',
      shows: 'model',
      view: { azimuth: -34, elevation: 24, zoom: 0.92, target: [0, 2, -3] },
      edge: 0.52,
      weighs: true,
      next: '',
    },
  ],
  claims: [
    {
      id: 'cleared',
      text: 'On 18 September 2016, no building stood on the plot.',
      verdict: 'seen',
      why: 'It can be seen in photographs published that day. You need nobody’s word for it.',
      sources: ['W-2016'],
    },
    {
      id: 'joined',
      text: 'The building was made by joining two houses.',
      verdict: 'reported',
      why: 'A thesis concludes this from sketches on land deeds. The uneven arches agree with it, but no photograph shows the houses being joined.',
      sources: ['T-thesis', 'C-12'],
    },
    {
      id: 'responsible',
      text: 'Who was responsible for what happened to it.',
      verdict: 'unknown',
      why: 'The sources disagree, and nothing here settles it. Saying so is part of the record.',
      sources: ['T-thesis', 'W-2016'],
    },
  ],
  openQuestion: 'Think of a building near you. If it were gone in seven weeks, what would you want to have been recorded about it?',
}
