import type { Footprint, Rect } from '../../world/types'

// The model on the table is cut out of the world: what lies inside the cut is
// on the plinth, and the rest is only there on the street, as a horizon.

const piece = <T extends Footprint>(from: T, minX: number, maxX: number, minZ: number, maxZ: number): T[] =>
  maxX - minX < 0.05 || maxZ - minZ < 0.05
    ? []
    : [{ ...from, x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, width: maxX - minX, depth: maxZ - minZ }]

const edges = (f: Footprint) => ({
  minX: f.x - f.width / 2,
  maxX: f.x + f.width / 2,
  minZ: f.z - f.depth / 2,
  maxZ: f.z + f.depth / 2,
})

/** The part of a footprint inside a rectangle: one piece, or none. */
export function inside<T extends Footprint>(footprint: T, cut: Rect): T[] {
  const f = edges(footprint)
  return piece(
    footprint,
    Math.max(f.minX, cut.minX),
    Math.min(f.maxX, cut.maxX),
    Math.max(f.minZ, cut.minZ),
    Math.min(f.maxZ, cut.maxZ),
  )
}

/** The parts of a footprint outside a rectangle: up to four pieces, which never overlap. */
export function outside<T extends Footprint>(footprint: T, cut: Rect): T[] {
  const f = edges(footprint)
  const left = Math.min(Math.max(cut.minX, f.minX), f.maxX)
  const right = Math.max(Math.min(cut.maxX, f.maxX), left)
  return [
    ...piece(footprint, f.minX, left, f.minZ, f.maxZ),
    ...piece(footprint, right, f.maxX, f.minZ, f.maxZ),
    ...piece(footprint, left, right, f.minZ, Math.min(cut.minZ, f.maxZ)),
    ...piece(footprint, left, right, Math.max(cut.maxZ, f.minZ), f.maxZ),
  ]
}
