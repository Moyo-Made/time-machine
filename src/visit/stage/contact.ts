import { BufferAttribute, BufferGeometry } from 'three'
import type { Footprint, WorldDefinition } from '../../world/types'

const REACH = 1.1
const STRENGTH = 0.34
const HEIGHT = 0.05

/** Things that meet the ground along their whole outline. An umbrella or a lean-to does not. */
const SITS = new Set(['minibus', 'fence', 'heap', 'house', 'wall', 'ruin'])

/** A soft dark skirt on the ground round everything that sits on it: where the light does not reach. */
export function contactShadows(world: WorldDefinition): BufferGeometry {
  const position: number[] = []
  const colour: number[] = []
  const corner = (x: number, z: number, alpha: number) => {
    position.push(x, HEIGHT, z)
    colour.push(0.05, 0.05, 0.04, alpha)
  }

  const skirt = (f: Footprint) => {
    const reach = Math.min(REACH, f.height * 0.4)
    const [x0, x1] = [f.x - f.width / 2, f.x + f.width / 2]
    const [z0, z1] = [f.z - f.depth / 2, f.z + f.depth / 2]
    const near = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as const
    const far = [[x0 - reach, z0 - reach], [x1 + reach, z0 - reach], [x1 + reach, z1 + reach], [x0 - reach, z1 + reach]] as const
    // Beneath it too: a vehicle stands clear of the ground.
    for (const i of [0, 2, 1, 0, 3, 2]) corner(...near[i]!, STRENGTH)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      corner(...near[i]!, STRENGTH)
      corner(...far[j]!, 0)
      corner(...far[i]!, 0)
      corner(...near[i]!, STRENGTH)
      corner(...near[j]!, STRENGTH)
      corner(...far[j]!, 0)
    }
  }
  for (const entity of [...world.buildings, ...world.props]) if (SITS.has(entity.kind)) skirt(entity)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 4))
  return geometry
}
