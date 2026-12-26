import { describe, expect, it } from 'vitest'
import { PICTURES } from '../content/pictures'
import { SURROUNDINGS } from '../era/eras'
import { isBlocked } from '../player/collision'
import { applyLook, DEFAULT_PLAYER_CONFIG as config, stepPlayer, type PlayerState } from '../player/movement'
import { MATCH } from '../story/match'
import { judge, omissionAt } from './matching'
import { FIRST_DAY } from './visitStore'

const stood = PICTURES[MATCH.picture]!.stood!
const { colliders, bounds } = SURROUNDINGS[FIRST_DAY]
const radians = (degrees: number) => (degrees * Math.PI) / 180
const there: PlayerState = { x: stood.at[0], z: stood.at[2], yaw: radians(stood.yaw), pitch: radians(stood.pitch) }

describe('standing where the photographer stood', () => {
  it('is somewhere a walker can get to, and so is the start', () => {
    for (const { x, z } of [there, MATCH.start]) {
      expect(isBlocked(x, z, config.radius, colliders)).toBe(false)
      expect(x > bounds.minX + 1 && x < bounds.maxX - 1 && z < bounds.maxZ - 1).toBe(true)
    }
  })

  it('knows the spot, and what is wrong near it', () => {
    expect(judge(there, stood).state).toBe('here')
    expect(judge({ ...there, yaw: there.yaw + Math.PI * 4 }, stood).state).toBe('here')
    expect(judge({ ...there, x: there.x + 3 }, stood)).toEqual({ state: 'close', hint: 'Step left' })
    expect(judge({ ...there, x: there.x - 3 }, stood)).toEqual({ state: 'close', hint: 'Step right' })
    expect(judge({ ...there, z: there.z - 4 }, stood)).toEqual({ state: 'close', hint: 'Step back' })
    expect(judge({ ...there, z: there.z + 3 }, stood)).toEqual({ state: 'close', hint: 'Step forward' })
    expect(judge({ ...there, yaw: there.yaw + 0.2 }, stood).hint).toBe('Look a little right')
    expect(judge({ ...there, pitch: 0.3 }, stood).hint).toBe('Look a little down')
    expect(judge({ ...there, yaw: there.yaw + 2 }, stood).hint).toBe('Turn right')
  })

  it('can be reached by doing only what the hints say', () => {
    let walker: PlayerState = { ...MATCH.start, pitch: 0 }
    const turn: Record<string, [number, number]> = { left: [-8, 0], right: [8, 0], up: [0, -8], down: [0, 8] }
    const step: Record<string, [number, number]> = { forward: [1, 0], back: [-1, 0], left: [0, -1], right: [0, 1] }
    let frames = 0
    while (judge(walker, stood).state !== 'here' && frames++ < 60 * 30) {
      const { hint } = judge(walker, stood)
      const way = hint.split(' ').at(-1)!
      if (/^(Turn|Look)/.test(hint)) walker = applyLook(walker, ...turn[way]!, config.lookSensitivity)
      else walker = stepPlayer(walker, { forward: step[way]![0], right: step[way]![1], run: false }, 1 / 60, colliders, bounds)
    }
    expect(judge(walker, stood).state).toBe('here')
    expect(frames / 60).toBeGreaterThan(2)
  })
})

describe('what the model leaves out', () => {
  const slack = { x: 0.03, y: 0.04 }

  it('is found by pointing at any part of it', () => {
    for (const omission of MATCH.omissions)
      for (const [left, top, right, bottom] of omission.at) {
        expect(left < right && top < bottom && left >= 0 && right <= 1 && top >= 0 && bottom <= 1, omission.id).toBe(true)
        expect(omissionAt(MATCH.omissions, (left + right) / 2, (top + bottom) / 2, slack)?.id).toBe(omission.id)
      }
  })

  it('forgives a near miss, and not a far one', () => {
    expect(omissionAt(MATCH.omissions, 0.63, 0.05, slack)?.id).toBe('figure')
    expect(omissionAt(MATCH.omissions, 0.45, 0.68, slack)).toBeUndefined()
  })
})
