import { BoxGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial } from 'three'
import { describe, expect, it } from 'vitest'
import { WORLDS } from '../../era/eras'
import { FIRST_DAY, SECOND_DAY } from '../visitStore'
import { bake } from './bake'
import { contactShadows } from './contact'
import { inside, outside } from './crop'
import { CUT, FIRST_DAY_PLANE, lineUpFrame, SECOND_DAY_PLANE, setEdgeX } from './stage'

const area = (pieces: { width: number; depth: number }[]) => pieces.reduce((sum, piece) => sum + piece.width * piece.depth, 0)

describe('cutting the world to the plinth', () => {
  const cut = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 }

  it.each([
    ['wholly inside', { x: 0, z: 0, width: 4, depth: 4 }, 1],
    ['across a corner', { x: 5, z: 5, width: 4, depth: 4 }, 1],
    ['right round it', { x: 0, z: 0, width: 30, depth: 20 }, 1],
    ['wholly outside', { x: 20, z: 0, width: 4, depth: 4 }, 0],
  ])('loses no ground: %s', (_, footprint, within) => {
    const whole = { ...footprint, id: 'a', height: 1 }
    expect(inside(whole, cut)).toHaveLength(within)
    expect(area(inside(whole, cut)) + area(outside(whole, cut))).toBeCloseTo(whole.width * whole.depth)
  })

  it('leaves every point of interest on the plinth, on both days', () => {
    for (const day of [FIRST_DAY, SECOND_DAY])
      for (const { id, marker } of WORLDS[day].pointsOfInterest) {
        expect(marker.x > CUT.minX && marker.x < CUT.maxX, id).toBe(true)
        expect(marker.z > CUT.minZ && marker.z < CUT.maxZ, id).toBe(true)
      }
  })

  it('has the same surroundings on both days, so one horizon serves', () => {
    const beyond = (day: typeof FIRST_DAY | typeof SECOND_DAY) => ({
      surfaces: WORLDS[day].surfaces.flatMap((surface) => outside(surface, CUT)),
      buildings: WORLDS[day].buildings.flatMap((building) => (building.model ? [] : outside(building, CUT))),
    })
    expect(beyond(SECOND_DAY)).toEqual(beyond(FIRST_DAY))
  })
})

describe('baking a day into one mesh', () => {
  it('keeps every triangle, place and colour', () => {
    const root = new Group()
    const red = new MeshStandardMaterial({ color: '#ff0000' })
    const box = new Mesh(new BoxGeometry(1, 1, 1), red)
    box.position.set(3, 0, 0)
    const many = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: '#ffffff' }), 2)
    many.setMatrixAt(0, new Matrix4().makeTranslation(0, 5, 0))
    many.setMatrixAt(1, new Matrix4().makeTranslation(0, 9, 0))
    many.setColorAt(0, new Color('#00ff00'))
    many.setColorAt(1, new Color('#0000ff'))
    root.add(box, many)
    root.updateMatrixWorld(true)

    const baked = bake(root)
    baked.computeBoundingBox()
    expect(baked.getAttribute('position').count).toBe(12 * 3 * 3)
    expect(baked.boundingBox!.max.toArray()).toEqual([3.5, 9.5, 0.5])
    const colour = baked.getAttribute('color')
    const at = (index: number) => [colour.getX(index), colour.getY(index), colour.getZ(index)]
    expect([at(0), at(36), at(72)]).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]])
  })
})

describe('the dividing edge', () => {
  it('keeps one side of each day, and never both', () => {
    setEdgeX(2)
    const left = { x: 1, y: 0, z: 0 }
    const right = { x: 3, y: 0, z: 0 }
    const kept = (plane: typeof FIRST_DAY_PLANE, point: typeof left) => plane.normal.x * point.x + plane.constant > 0
    expect([kept(FIRST_DAY_PLANE, left), kept(FIRST_DAY_PLANE, right)]).toEqual([true, false])
    expect([kept(SECOND_DAY_PLANE, left), kept(SECOND_DAY_PLANE, right)]).toEqual([false, true])
  })
})

it('shades the ground only round what sits on it', () => {
  expect(contactShadows(WORLDS[FIRST_DAY]).getAttribute('position').count).toBeGreaterThan(0)
  expect(contactShadows({ ...WORLDS[FIRST_DAY], buildings: [], props: [] }).getAttribute('position').count).toBe(0)
})

it('frames a photograph whole, in any window', () => {
  for (const [width, height] of [[1280, 720], [390, 664], [844, 390]] as const) {
    const frame = lineUpFrame(width, height, 1.4)
    expect(frame.width).toBeLessThanOrEqual(width)
    expect(frame.height).toBeLessThanOrEqual(height)
    expect(frame.width / frame.height).toBeCloseTo(1.4)
  }
})
