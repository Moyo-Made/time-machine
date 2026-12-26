import type { Stood } from '../content/pictures'
import type { PlayerState } from '../player/movement'
import type { Omission } from '../story/match'

const DEGREES = 180 / Math.PI
/** Where the photographer stood is an estimate, so nearby counts. Metres. */
const NEAR_ENOUGH = 1.5
const CLOSE = 6
/** Degrees. */
const AIMED = 1.2
const FACING_AWAY = 28

export interface Judgement {
  readonly state: 'far' | 'close' | 'here'
  readonly hint: string
}

const turned = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180

/** How a walker's view compares with the photographer's, and the one thing to change first. */
export function judge(walker: PlayerState, { at, yaw, pitch }: Stood): Judgement {
  // Where the middle of the photograph falls on the building's front, which stands along z = 0.
  const reach = at[2] / Math.cos(yaw / DEGREES)
  const middle = { x: at[0] - Math.sin(yaw / DEGREES) * reach, up: Math.tan(pitch / DEGREES) * reach }

  const away = Math.hypot(at[0] - walker.x, at[2] - walker.z)
  const state = away > CLOSE ? 'far' : 'close'
  const left = turned((Math.atan2(walker.x - middle.x, walker.z) - walker.yaw) * DEGREES)
  if (Math.abs(left) > FACING_AWAY) return { state, hint: `Turn ${left > 0 ? 'left' : 'right'}` }

  if (away > NEAR_ENOUGH) {
    const [dx, dz] = [at[0] - walker.x, at[2] - walker.z]
    const [sin, cos] = [Math.sin(walker.yaw), Math.cos(walker.yaw)]
    const forward = -dx * sin - dz * cos
    const right = dx * cos - dz * sin
    const step = Math.abs(forward) > Math.abs(right) ? (forward > 0 ? 'forward' : 'back') : right > 0 ? 'right' : 'left'
    return { state, hint: `${state === 'far' ? 'Walk' : 'Step'} ${step}` }
  }

  if (Math.abs(left) > AIMED) return { state, hint: `Look a little ${left > 0 ? 'left' : 'right'}` }
  const up = (Math.atan2(middle.up, Math.hypot(walker.x - middle.x, walker.z)) - walker.pitch) * DEGREES
  if (Math.abs(up) > AIMED) return { state, hint: `Look a little ${up > 0 ? 'up' : 'down'}` }
  return { state: 'here', hint: 'It lines up' }
}

/** What was pointed at, allowing for a finger's width. Shares of the picture throughout. */
export function omissionAt(omissions: readonly Omission[], x: number, y: number, slack: { x: number; y: number }) {
  let best: { omission: Omission; miss: number } | undefined
  for (const omission of omissions)
    for (const [left, top, right, bottom] of omission.at) {
      const miss = Math.hypot(Math.max(left - x, 0, x - right) / slack.x, Math.max(top - y, 0, y - bottom) / slack.y)
      if (miss <= 1 && (!best || miss < best.miss)) best = { omission, miss }
    }
  return best?.omission
}
