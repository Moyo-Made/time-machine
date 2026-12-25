import nigeria from './nigeria.json'

// The outline of Nigeria and its great rivers, simplified from Natural Earth
// (public domain), laid out flat for the table. The borders are today's, so
// this map may stand only behind a place shown in a recent year. An older
// period needs an older map.

const MIDDLE = { lon: 8.68, lat: 9.08 }
const METRES_PER_DEGREE = 3.5
const SQUEEZE = Math.cos((MIDDLE.lat * Math.PI) / 180)

export interface OnTable {
  readonly x: number
  readonly z: number
}

/** Longitude and latitude to a point on the table. North is away from the viewer. */
export const toTable = (lon: number, lat: number): OnTable => ({
  x: (lon - MIDDLE.lon) * SQUEEZE * METRES_PER_DEGREE,
  z: -(lat - MIDDLE.lat) * METRES_PER_DEGREE,
})

const line = (points: readonly (readonly number[])[]) => points.map(([lon, lat]) => toTable(lon!, lat!))

export const LAND: readonly (readonly OnTable[])[] = nigeria.land.map(line)
export const RIVERS: readonly { readonly name: string; readonly line: readonly OnTable[] }[] = nigeria.rivers.map(
  ([name, points]) => ({ name: name as string, line: line(points as number[][]) }),
)

export const TINUBU_SQUARE = toTable(3.392, 6.454)
