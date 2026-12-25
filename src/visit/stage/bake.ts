import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix3,
  Matrix4,
  Vector3,
  type InstancedMesh,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
} from 'three'

interface Buffers {
  position: number[]
  normal: number[]
  colour: number[]
}

/**
 * Turns everything under `root` into one geometry with its colours painted on
 * the corners. The world is still, and its materials differ only in colour, so
 * a hundred draw calls become one with no change to what is seen.
 *
 * World matrices must be up to date.
 */
export function bake(root: Object3D): BufferGeometry {
  const out: Buffers = { position: [], normal: [], colour: [] }
  const matrix = new Matrix4()

  root.traverse((child) => {
    const mesh = child as Mesh
    if (!mesh.isMesh) return
    const material = mesh.material as MeshStandardMaterial
    const instanced = child as InstancedMesh
    if (!instanced.isInstancedMesh) {
      append(out, mesh.geometry, mesh.matrixWorld, material.color, material.flatShading)
      return
    }
    const tint = new Color()
    for (let index = 0; index < instanced.count; index++) {
      instanced.getMatrixAt(index, matrix)
      matrix.premultiply(instanced.matrixWorld)
      if (instanced.instanceColor) instanced.getColorAt(index, tint)
      append(
        out,
        mesh.geometry,
        matrix,
        instanced.instanceColor ? tint.clone().multiply(material.color) : material.color,
        material.flatShading,
      )
    }
  })

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(out.position), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(out.normal), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(out.colour), 3))
  return geometry
}

const corners = [new Vector3(), new Vector3(), new Vector3()] as const
const normals = [new Vector3(), new Vector3(), new Vector3()] as const
const side = new Vector3()

function append(out: Buffers, geometry: BufferGeometry, matrix: Matrix4, colour: Color, faceted: boolean) {
  const position = geometry.attributes.position!
  const normal = geometry.attributes.normal
  const { index } = geometry
  const count = index ? index.count : position.count
  const turn = new Matrix3().getNormalMatrix(matrix)

  for (let start = 0; start < count; start += 3) {
    corners.forEach((corner, offset) => {
      const vertex = index ? index.getX(start + offset) : start + offset
      corner.fromBufferAttribute(position, vertex).applyMatrix4(matrix)
      if (!faceted && normal) normals[offset]!.fromBufferAttribute(normal, vertex).applyMatrix3(turn).normalize()
    })
    if (faceted || !normal) {
      const [a, b, c] = corners
      normals[0].copy(b).sub(a).cross(side.copy(c).sub(a)).normalize()
      normals[1].copy(normals[0])
      normals[2].copy(normals[0])
    }
    corners.forEach((corner, offset) => {
      const { x, y, z } = normals[offset]!
      out.position.push(corner.x, corner.y, corner.z)
      out.normal.push(x, y, z)
      out.colour.push(colour.r, colour.g, colour.b)
    })
  }
}
