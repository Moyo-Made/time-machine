import { useMemo } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  Shape,
} from 'three'
import { LAND, RIVERS, TINUBU_SQUARE, type OnTable } from '../../atlas/project'

const THICKNESS = 1.1
const TOP = 0

const land = new MeshStandardMaterial({ color: '#8d9a83', roughness: 0.95 })
const water = new MeshStandardMaterial({ color: '#23402f', roughness: 1, side: DoubleSide })
const lit = new MeshBasicMaterial({ color: '#f4c62f', toneMapped: false, side: DoubleSide })
const PIN = new CylinderGeometry(0.16, 0.16, 2.4, 16)
const RING = new RingGeometry(0.72, 0.94, 40)

function landShape(outline: readonly OnTable[]) {
  const shape = new Shape()
  outline.forEach(({ x, z }, index) => (index === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)))
  return shape
}

/** The rivers as one flat ribbon each, a little wider than they are, so they read from across the table. */
function riverRibbons() {
  const position: number[] = []
  for (const { name, line } of RIVERS) {
    const half = name === 'Niger' || name === 'Benue' || name === 'Bénoué' ? 0.17 : 0.07
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i]!, line[i + 1]!]
      const length = Math.hypot(b.x - a.x, b.z - a.z) || 1
      const [nx, nz] = [(-(b.z - a.z) / length) * half, ((b.x - a.x) / length) * half]
      const y = TOP + 0.02
      const corners = [
        [a.x + nx, y, a.z + nz], [b.x + nx, y, b.z + nz], [b.x - nx, y, b.z - nz],
        [a.x + nx, y, a.z + nz], [b.x - nx, y, b.z - nz], [a.x - nx, y, a.z - nz],
      ]
      for (const corner of corners) position.push(...(corner as number[]))
      // A disc at each bend, so the ribbon turns without a gap.
      for (let k = 0; k < 10; k++) {
        const [from, to] = [(k / 10) * Math.PI * 2, ((k + 1) / 10) * Math.PI * 2]
        position.push(b.x, y, b.z, b.x + Math.cos(to) * half, y, b.z + Math.sin(to) * half, b.x + Math.cos(from) * half, y, b.z + Math.sin(from) * half)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(position.length).map((_, index) => (index % 3 === 1 ? 1 : 0)), 3))
  return geometry
}

/** The country as a low relief with one lit place. */
export function Atlas({ shown }: { shown: boolean }) {
  const shapes = useMemo(
    () =>
      new ExtrudeGeometry(LAND.map(landShape), {
        depth: THICKNESS,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.1,
        bevelSegments: 2,
      }),
    [],
  )
  const rivers = useMemo(() => riverRibbons(), [])

  return (
    <group visible={shown}>
      <mesh geometry={shapes} material={land} rotation={[-Math.PI / 2, 0, 0]} position={[0, TOP - THICKNESS - 0.12, 0]} castShadow receiveShadow />
      <mesh geometry={rivers} material={water} receiveShadow />
      <mesh geometry={PIN} material={lit} position={[TINUBU_SQUARE.x, 1.2, TINUBU_SQUARE.z]} />
      <mesh geometry={RING} material={lit} rotation={[-Math.PI / 2, 0, 0]} position={[TINUBU_SQUARE.x, 0.05, TINUBU_SQUARE.z]} />
    </group>
  )
}
