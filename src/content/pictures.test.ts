import { PerspectiveCamera, Vector3, MathUtils } from 'three'
import { describe, expect, it } from 'vitest'
import { EAST, JOIN, WEST } from '../world/ilojo/layout'
import { PICTURES } from './pictures'

// Tops of the parapet's end piers and the pier in the middle, on the model and
// as read by eye off each photograph, in shares of its width and height.
const PIERS = [WEST + 0.38, JOIN, EAST - 0.28].map((x) => new Vector3(x, 10.08, 0))
const SEEN: Record<string, [number, number][]> = {
  'C-01': [[0.043, 0.279], [0.532, 0.259], [0.965, 0.234]],
  'C-12': [[0.111, 0.034], [0.596, 0.085], [0.954, 0.13]],
  'C-13': [[0.415, 0.364], [0.674, 0.313], [0.966, 0.257]],
}

describe('where the cameras stood', () => {
  it('is worked out for the three photographs of the whole front', () => {
    expect(Object.keys(PICTURES).filter((id) => PICTURES[id]!.stood).sort()).toEqual(Object.keys(SEEN))
  })

  it.each(Object.keys(SEEN))('puts the parapet of the model over the one in %s', (id) => {
    const { stood, frame } = PICTURES[id]!
    const { at, yaw, pitch, roll, fov } = stood!
    const camera = new PerspectiveCamera(fov, frame.width / frame.height)
    camera.position.set(...at)
    camera.rotation.set(MathUtils.degToRad(pitch), MathUtils.degToRad(yaw), MathUtils.degToRad(roll), 'YXZ')
    camera.updateMatrixWorld()
    PIERS.forEach((pier, index) => {
      const seen = pier.clone().project(camera)
      expect(Math.abs((seen.x + 1) / 2 - SEEN[id]![index]![0])).toBeLessThan(0.03)
      expect(Math.abs((1 - seen.y) / 2 - SEEN[id]![index]![1])).toBeLessThan(0.03)
    })
    // Held by someone standing.
    expect(at[1]).toBeGreaterThan(1)
    expect(at[1]).toBeLessThan(2.2)
  })
})
