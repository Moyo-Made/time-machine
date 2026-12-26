import type { SourceId } from './sources'

// How each source is introduced to a visitor: a short name to cite it by,
// what it is, and what it cannot tell you. The full reference is in
// sources.ts. Written from docs/research/milestone-05/visual-evidence.md and
// thesis-findings.md.

export interface RecordNote {
  /** Used in place of the id wherever a statement cites it. */
  readonly short: string
  readonly shows: string
  readonly cannotTell: string
}

export const RECORDS: Record<SourceId, RecordNote> = {
  'C-01': {
    short: 'Kelechi Anabaraonye, about September 2016',
    shows: 'The front, a little from the right. A notice hangs from the parapet that is not there on 1 August.',
    cannotTell: 'The day it was taken, for certain: the camera recorded none, and 7 September is the contributor’s own date. The notice’s small print cannot be read.',
  },
  'C-02': {
    short: 'Yeniajayiii, far view, undated',
    shows: 'The building among its neighbours, with modern blocks behind.',
    cannotTell: 'When it was taken. The camera recorded no date. The notice on the parapet places it between August and 11 September 2016.',
  },
  'C-05': {
    short: 'Yeniajayiii, side view, undated',
    shows: 'The Bamgbose Street side: two bays deep, with the same arches, balconies and parapet.',
    cannotTell: 'When it was taken, beyond August or early September 2016.',
  },
  'C-06': {
    short: 'Yeniajayiii, side and street, undated',
    shows: 'The same side from the street, with stalls under lean-to roofs along its foot and a lower brick range behind.',
    cannotTell: 'When it was taken, beyond August or early September 2016. The notice’s heading can be read, and most of its wording cannot.',
  },
  'C-10': {
    short: 'Kelechi Anabaraonye, 17 July 2016',
    shows: 'The ground floor two weeks before the day shown in the model, with lean-to roofs and red and white tape.',
    cannotTell: 'Whether the ground floor still looked like this on 1 August. The model leaves it plain for that reason.',
  },
  'C-11': {
    short: 'Kelechi Anabaraonye, 17 July 2016 (second)',
    shows: 'The front seen from close by, taken within a minute of the other photograph of that day.',
    cannotTell: 'What lay behind the front, or who used the building.',
  },
  'C-12': {
    short: 'Omoeko Media, 1 August 2016',
    shows: 'The whole front above the market. This is the main source for the model’s upper floor.',
    cannotTell: 'What the ground floor looked like: the market hides it. It was taken from the left, which makes the left-hand bays look a little larger than they are.',
  },
  'C-13': {
    short: 'Chukwuka Tolulope Obu, 1 August 2016',
    shows: 'The front on the same day as the main photograph, from another spot. The two were checked against each other.',
    cannotTell: 'The wording of the banners on the balconies. It is a small picture and the lettering is lost.',
  },
  'M-1913': {
    short: 'Plan of Lagos, 1913',
    shows: 'Tinubu Square and the streets round it, with the name Fernandez at the square’s inland point.',
    cannotTell: 'Which building the name stood for, or what it looked like. The plan draws no outline for it.',
  },
  'W-2016': {
    short: 'Kọ́lá Túbọ̀sún, 18 September 2016',
    shows: 'Ten photographs taken on the plot a week after the building came down, with an account by the writer who was there. The second day of the model rests on them.',
    cannotTell: 'What the plot looked like on any other day.',
  },
  'N-9138069e': {
    short: 'Duckworth Collection print, undated',
    shows: 'A black and white print of the whole front, almost square on, with an open space before it and a hotel sign on the wall. It shows arches on both floors.',
    cannotTell: 'Its date. The catalogue gives only the span of the whole collection, 1930 to 1972.',
  },
  'T-thesis': {
    short: 'Leiden University thesis, 2021',
    shows: 'A study of the building’s history and the arguments over it, built on land deeds, archives and interviews.',
    cannotTell: 'It reports documents that have not been checked again for this project. Where it draws a conclusion, the conclusion is its author’s.',
  },
  'T-deeds': {
    short: 'Deed sketch, 1914',
    shows: 'The outline of the plot with its sides in feet and inches. The width of the model’s front comes from it.',
    cannotTell: 'How the building looked. It was read from a small reproduction in the thesis, so a figure may be misread.',
  },
}

export const shortName = (id: SourceId) => RECORDS[id]?.short ?? id
