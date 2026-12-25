import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial, type BufferGeometry, type Group, type Mesh, type Object3D, type Plane } from 'three'
import { loadModel } from '../../render/models'
import { WorldView } from '../../render/WorldView'
import type { WorldDefinition } from '../../world/types'
import { bake } from './bake'
import { contactShadows } from './contact'
import { stage } from './stage'

interface DayProps {
  world: WorldDefinition
  /** What this day is cut by. Without one it is drawn whole. */
  plane: Plane
  byBasis: boolean
  /** Asked every frame, so that a day wholly behind the edge costs nothing. */
  shown: () => boolean
  onReady?: () => void
}

/** The shapes of every model this world needs, once each has loaded or failed for good. Null until then. */
function useModelShapes(world: WorldDefinition) {
  const [shapes, setShapes] = useState<ReadonlySet<BufferGeometry> | null>(null)
  useEffect(() => {
    let current = true
    const needed = world.buildings.flatMap((building) => (building.model ? [loadModel(building.model.asset)] : []))
    Promise.allSettled(needed).then((results) => {
      const found = new Set<BufferGeometry>()
      for (const result of results) {
        if (result.status === 'fulfilled') result.value.scene.traverse((child) => isMesh(child) && found.add(child.geometry))
      }
      if (current) setShapes(found)
    })
    return () => {
      current = false
    }
  }, [world])
  return shapes
}

const isMesh = (object: Object3D): object is Mesh => (object as Mesh).isMesh

function holds(root: Object3D, shapes: ReadonlySet<BufferGeometry>) {
  const missing = new Set(shapes)
  root.traverse((child) => isMesh(child) && missing.delete(child.geometry))
  return missing.size === 0
}

/** Frames to wait for a loaded model to replace its stand-in before drawing what is there. */
const PATIENCE = 240

/**
 * One day of the site, drawn from the same world data as everywhere else and
 * then baked into a single mesh, cut by the dividing edge.
 */
export function Day({ world, plane, byBasis, shown, onReady }: DayProps) {
  const shapes = useModelShapes(world)
  const source = useRef<Group>(null)
  const drawn = useRef<Group>(null)
  const waited = useRef(0)
  const [baked, setBaked] = useState<{ byBasis: boolean; geometry: BufferGeometry } | null>(null)
  const pending = shapes !== null && baked?.byBasis !== byBasis

  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        side: DoubleSide,
        clippingPlanes: [plane],
        clipShadows: true,
      }),
    [plane],
  )
  const skirts = useMemo(() => contactShadows(world), [world])
  const skirtMaterial = useMemo(
    () =>
      new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, clippingPlanes: [plane] }),
    [plane],
  )

  useEffect(() => () => baked?.geometry.dispose(), [baked])
  useEffect(() => {
    if (baked) onReady?.()
  }, [baked, onReady])

  useFrame(() => {
    if (drawn.current) drawn.current.visible = shown()
    if (!pending || !source.current) {
      waited.current = 0
      return
    }
    waited.current += 1
    if (waited.current < 2 || (!holds(source.current, shapes) && waited.current < PATIENCE)) return
    source.current.updateWorldMatrix(true, true)
    setBaked({ byBasis, geometry: bake(source.current) })
    stage.shadowsStale = true
  })

  return (
    <>
      {pending && (
        <group ref={source} visible={false}>
          <WorldView world={world} byBasis={byBasis} ground={false} />
        </group>
      )}
      <group ref={drawn}>
        {baked && <mesh geometry={baked.geometry} material={material} castShadow receiveShadow />}
        {!byBasis && <mesh geometry={skirts} material={skirtMaterial} renderOrder={1} />}
      </group>
    </>
  )
}

