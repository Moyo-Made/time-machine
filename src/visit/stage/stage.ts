import { MathUtils, Plane, Vector3 } from 'three'
import type { Rect } from '../../world/types'

// What moves every frame on the visitor's stage, kept out of React and out of
// the store: where the camera is between the table and the street, and where
// the dividing edge is between the two days.

/** The ground on the plinth. The street reaches a little further back than this. */
export const CUT: Rect = { minX: -17, maxX: 16, minZ: -23, maxZ: 21 }
/** The dividing edge rests just clear of the model on either side. */
export const EDGE_FROM = CUT.minX - 0.6
export const EDGE_TO = CUT.maxX + 0.6

export const edgeAt = (share: number) => EDGE_FROM + (EDGE_TO - EDGE_FROM) * share

export const stage = {
  /** 0 at the table, 1 on the street. */
  down: 0,
  /** 0 on its own feet, 1 where a photographer stood. */
  lined: 0,
  /** From the camera to what it looks at, at the table. */
  distance: 100,
  /** The dividing edge, in metres along x. The first day is to its left. */
  edgeX: EDGE_TO,
  /** What words cover, in pixels, so the model can stand clear of it. */
  inset: { left: 0, top: 0, bottom: 0 },
  /** The visitor's own turn and zoom, on top of the view the story asks for. */
  orbit: { azimuth: 0, elevation: 0, zoom: 1 },
  /** Set to have the shadows drawn again on the next frame. They are otherwise left alone. */
  shadowsStale: true,
}

/** Keeps what is left of the edge. */
export const FIRST_DAY_PLANE = new Plane(new Vector3(-1, 0, 0), EDGE_TO)
/** Keeps what is right of it. */
export const SECOND_DAY_PLANE = new Plane(new Vector3(1, 0, 0), -EDGE_TO)

export function setEdgeX(x: number) {
  if (x === stage.edgeX) return
  stage.edgeX = x
  FIRST_DAY_PLANE.constant = x
  SECOND_DAY_PLANE.constant = -x
  stage.shadowsStale = true
}

export const smooth = (t: number) => t * t * (3 - 2 * t)
export const mix = (from: number, to: number, t: number) => from + (to - from) * t

/** Turns the table, in degrees, within what there is to see. The back is not reconstructed. */
export function turnTable(azimuth: number, elevation: number) {
  stage.orbit.azimuth = MathUtils.clamp(stage.orbit.azimuth + azimuth, -110, 110)
  stage.orbit.elevation = MathUtils.clamp(stage.orbit.elevation + elevation, -40, 60)
}
export function zoomTable(factor: number) {
  stage.orbit.zoom = MathUtils.clamp(stage.orbit.zoom * factor, 0.35, 1.6)
}

/** The size a photograph is shown at over the model, in pixels. It sits in the middle of the window. */
export function lineUpFrame(width: number, height: number, aspect: number) {
  // Twice the height of the controls under it, which take more lines in a narrow window.
  const controls = width < 480 ? 360 : width <= 820 || width <= height ? 260 : 210
  const tallest = Math.max(height - controls, 120)
  const widest = width - 24
  const shown = Math.min(tallest, widest / aspect)
  return { width: shown * aspect, height: shown }
}
