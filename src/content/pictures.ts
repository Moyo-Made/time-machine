import type { SourceId } from './sources'

// The pictures that may be shown: unaltered copies, scaled to fit, of sources
// whose licence allows it. A picture belongs here only if its source has
// `mayDisplay`; assets.test.ts holds the folder and this list to each other.

/** Where a camera stood, found by eye against the model. Metres and degrees. */
export interface Stood {
  readonly at: readonly [x: number, y: number, z: number]
  readonly yaw: number
  readonly pitch: number
  readonly roll: number
  /** From the top of the picture to the bottom. */
  readonly fov: number
}

interface PictureNote {
  readonly file: string
  readonly frame: { readonly width: number; readonly height: number }
  readonly alt: string
  readonly stood?: Stood
}

export interface Picture extends PictureNote {
  readonly url: string
}

export const PICTURES: Readonly<Record<SourceId, PictureNote>> = {
  'C-01': {
    file: 'C-01.jpg',
    frame: { width: 1334, height: 1334 },
    alt: 'The two-storey front with six arched upper openings and iron balconies. A notice hangs from the parapet.',
    stood: { at: [5.68, 1.57, 29.76], yaw: 9.9, pitch: 6.5, roll: 0.4, fov: 36 },
  },
  'C-02': {
    file: 'C-02.jpg',
    frame: { width: 1152, height: 768 },
    alt: 'The building from further off, among its neighbours, with tall modern blocks behind.',
  },
  'C-05': {
    file: 'C-05.jpg',
    frame: { width: 1152, height: 768 },
    alt: 'The side of the building: two bays with arched openings and balconies, and a pierced parapet.',
  },
  'C-06': {
    file: 'C-06.jpg',
    frame: { width: 1024, height: 1536 },
    alt: 'The side of the building from the street, with stalls under lean-to roofs along its foot.',
  },
  'C-10': {
    file: 'C-10.jpg',
    frame: { width: 1200, height: 1600 },
    alt: 'The front from the ground, with rusted lean-to roofs and red and white tape across the ground floor.',
  },
  'C-11': {
    file: 'C-11.jpg',
    frame: { width: 1200, height: 1600 },
    alt: 'The front from close by, looking up at the balconies.',
  },
  'C-12': {
    file: 'C-12.jpg',
    frame: { width: 1600, height: 1143 },
    alt: 'The whole front above market umbrellas and yellow minibuses, seen from the left.',
    stood: { at: [-1.75, 1.24, 29.86], yaw: -2.5, pitch: 3.9, roll: 3.8, fov: 28.9 },
  },
  'C-13': {
    file: 'C-13.jpg',
    frame: { width: 800, height: 530 },
    alt: 'The front on the same day, with market umbrellas and yellow minibuses before it.',
    stood: { at: [8.1, 1.84, 23.17], yaw: 29.9, pitch: 9.2, roll: 2.6, fov: 47.5 },
  },
  'M-1913': {
    file: 'M-1913.jpg',
    frame: { width: 880, height: 880 },
    alt: 'Part of a survey plan of Lagos, showing the triangle of Tinubu Square and the streets round it.',
  },
}

const files = import.meta.glob<string>('../archive/*.jpg', { eager: true, query: '?url', import: 'default' })

/** The picture of a source, if there is one here to show. */
export function pictureOf(id: SourceId): Picture | undefined {
  const note = PICTURES[id]
  const url = note && files[`../archive/${note.file}`]
  return note && url ? { ...note, url } : undefined
}
