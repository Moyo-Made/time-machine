import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry,
  Color,
  DoubleSide,
  Fog,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  type DirectionalLight,
  type Group,
  type HemisphereLight,
  type Mesh,
  type Scene,
  type WebGLRenderer,
} from 'three'
import { SITE_OF, WORLDS } from '../../era/eras'
import { WorldView } from '../../render/WorldView'
import type { Building, WorldDefinition } from '../../world/types'
import { FIRST_DAY, SECOND_DAY, useVisitStore } from '../visitStore'
import { inside, outside } from './crop'
import { Day } from './Day'
import { CUT, EDGE_FROM, EDGE_TO, FIRST_DAY_PLANE, mix, SECOND_DAY_PLANE, smooth, stage } from './stage'

// The model: a plinth with the site on it, on both days, and the edge between
// them. The model stops where the evidence stops. Going down to the street, the
// floor comes up to meet the pavement and the surroundings appear beyond it as
// the same plain masses they are everywhere else.

const cutOut = (world: WorldDefinition): WorldDefinition => ({
  ...world,
  surfaces: world.surfaces.flatMap((surface) => inside(surface, CUT)),
  buildings: world.buildings.flatMap((building) => (building.model ? [building] : inside(building, CUT))),
})

/** What the plinth leaves out. It is the same on both days. */
const horizon = (world: WorldDefinition): WorldDefinition => ({
  ...world,
  surfaces: world.surfaces.flatMap((surface) => outside(surface, CUT)),
  buildings: world.buildings.flatMap((building) =>
    building.model ? [] : outside(building, CUT).map((piece, index) => ({ ...piece, id: `${piece.id}-${index}` })),
  ),
  props: [],
})

const FIRST = cutOut(WORLDS[FIRST_DAY])
const SECOND = cutOut(WORLDS[SECOND_DAY])
const BEYOND = horizon(WORLDS[FIRST_DAY])

const WIDTH = CUT.maxX - CUT.minX
const DEPTH = CUT.maxZ - CUT.minZ
const MID_X = (CUT.minX + CUT.maxX) / 2
const MID_Z = (CUT.minZ + CUT.maxZ) / 2

const BOX = new BoxGeometry(1, 1, 1)
const SHEET = new PlaneGeometry(1, 1)

const GALLERY = new Color('#14291c')
const POSTER = new Color('#f8b410')
const TABLE = new Color('#1e3a25')
const SKY = new Color('#c4d0db')
const PAVEMENT = new Color('#8f8b82')
const TABLE_LEVEL = -3.2
const STREET_LEVEL = -0.012

const SIGNAL = '#f4c62f'
/** On the yellow of the opening a yellow edge would not show. */
const OPENING_EDGE = '#d8281e'
const PLINTH = '#28492f'
const OPENING_PLINTH = '#14130f'
const CUT_FACE = new MeshStandardMaterial({ color: '#d9d3c4', roughness: 1, side: DoubleSide })
const edgeLine = new MeshBasicMaterial({ color: SIGNAL, toneMapped: false })
const edgeSheet = new MeshBasicMaterial({
  color: SIGNAL,
  transparent: true,
  opacity: 0.13,
  side: DoubleSide,
  depthWrite: false,
  toneMapped: false,
})
const EDGE_HEIGHT = 13

/** Buildings that only the first day has. Cut through, each shows a plain face: nothing is known of what was inside. */
const CUT_THROUGH = FIRST.buildings.filter(
  (building) => !SECOND.buildings.some((other) => other.id === building.id && other.height === building.height),
)

/** A modelled front stands a little proud of the mass behind it, and its parapet above. */
const faceOf = (building: Building) => {
  const [front, height] = building.model ? [0.42, building.height * 0.89] : [0, building.height]
  return {
    from: building.x - building.width / 2,
    to: building.x + building.width / 2,
    z: building.z - front / 2,
    depth: building.depth - front,
    height,
  }
}
const FACES = CUT_THROUGH.map(faceOf)

function DividingEdge() {
  const group = useRef<Group>(null)
  const faces = useRef<Group>(null)

  useFrame(() => {
    const x = stage.edgeX
    const colour = useVisitStore.getState().begun ? SIGNAL : OPENING_EDGE
    edgeLine.color.set(colour)
    edgeSheet.color.set(colour)
    if (group.current) {
      group.current.visible = x > EDGE_FROM + 0.05 && x < EDGE_TO - 0.05
      group.current.position.x = x
    }
    faces.current?.children.forEach((face, index) => {
      const { from, to } = FACES[index]!
      face.visible = x > from + 0.02 && x < to - 0.02
      face.position.x = x - 0.015
    })
  })

  return (
    <>
      <group ref={group}>
        <mesh geometry={SHEET} material={edgeSheet} position={[0, EDGE_HEIGHT / 2, MID_Z]} rotation={[0, Math.PI / 2, 0]} scale={[DEPTH + 1, EDGE_HEIGHT, 1]} renderOrder={3} />
        <mesh geometry={BOX} material={edgeLine} position={[0, 0.1, MID_Z]} scale={[0.14, 0.1, DEPTH + 0.8]} />
        <mesh geometry={BOX} material={edgeLine} position={[0, EDGE_HEIGHT / 2 - 0.8, CUT.maxZ + 0.4]} scale={[0.16, EDGE_HEIGHT + 1.6, 0.16]} />
      </group>
      <group ref={faces}>
        {FACES.map((face, index) => (
          <mesh
            key={CUT_THROUGH[index]!.id}
            geometry={SHEET}
            material={CUT_FACE}
            position={[0, face.height / 2, face.z]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[face.depth, face.height, 1]}
          />
        ))}
      </group>
    </>
  )
}

function Light({ shadowSize }: { shadowSize: number }) {
  const { sun } = SITE_OF[FIRST_DAY].atmosphere
  const target = useMemo(() => new Object3D(), [])
  const sky = useRef<HemisphereLight>(null)
  const lamp = useRef<DirectionalLight>(null)
  const length = Math.hypot(sun.x, sun.y, sun.z)
  const away = 60
  const reach = 31

  useFrame(() => {
    // A new light has no shadows until they are asked for, and cannot be drawn with before then.
    if (lamp.current && !lamp.current.shadow.map) stage.shadowsStale = true
    if (sky.current) sky.current.intensity = mix(1.25, 1.7, smooth(stage.down))
  })

  return (
    <>
      <hemisphereLight ref={sky} args={['#dfe9ef', '#6b6656', 1.25]} />
      <primitive object={target} position={[MID_X, 0, MID_Z]} />
      <directionalLight
        key={shadowSize}
        ref={lamp}
        color="#ffe6bd"
        intensity={3.3}
        position={[MID_X + (sun.x / length) * away, (sun.y / length) * away, MID_Z + (sun.z / length) * away]}
        target={target}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.09}
      >
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 1, away * 2]} />
      </directionalLight>
    </>
  )
}

function setTheRoom(scene: Scene, gl: WebGLRenderer) {
  const background = GALLERY.clone()
  scene.background = background
  scene.fog = new Fog(background.clone(), 1e4, 2e4)
  gl.shadowMap.autoUpdate = false
  gl.localClippingEnabled = true
  return () => {
    scene.background = null
    scene.fog = null
    gl.shadowMap.autoUpdate = true
    gl.localClippingEnabled = false
  }
}

function setAir(scene: Scene, air: number) {
  const [near, far] = SITE_OF[FIRST_DAY].atmosphere.haze
  const background = scene.background as Color
  const fog = scene.fog as Fog
  background.lerpColors(useVisitStore.getState().begun ? GALLERY : POSTER, SKY, air)
  fog.color.copy(background)
  // At the table, the floor fades out just past the model.
  fog.near = mix(stage.distance + 24, near, air)
  fog.far = mix(stage.distance + 90, far, air)
}

const airAt = (down: number) => smooth(Math.max(0, down * 1.6 - 0.6))

const redrawShadows = (gl: WebGLRenderer) => {
  gl.shadowMap.needsUpdate = true
}

/** The room round the table, turning into the open air round the street. */
function Surroundings({ shown }: { shown: boolean }) {
  const scene = useThree((three) => three.scene)
  const gl = useThree((three) => three.gl)
  const floor = useRef<Mesh>(null)
  const beyond = useRef<Group>(null)
  const last = useRef(-1)

  const floorMaterial = useMemo(() => new MeshStandardMaterial({ color: TABLE.clone(), roughness: 1 }), [])
  const plinthMaterial = useMemo(() => new MeshStandardMaterial({ color: PLINTH, roughness: 0.85 }), [])
  const slabMaterial = useMemo(() => new MeshStandardMaterial({ color: '#a8a295', roughness: 1 }), [])

  useEffect(() => {
    last.current = -1
    return setTheRoom(scene, gl)
  }, [scene, gl])

  useFrame(() => {
    const { begun } = useVisitStore.getState()
    setAir(scene, airAt(stage.down))
    floorMaterial.color.lerpColors(begun ? TABLE : POSTER, PAVEMENT, airAt(stage.down))
    plinthMaterial.color.set(begun ? PLINTH : OPENING_PLINTH)
    if (floor.current) floor.current.visible = begun || stage.down > 0
    if (last.current !== stage.down) {
      last.current = stage.down
      const t = smooth(stage.down)
      if (floor.current) floor.current.position.y = mix(TABLE_LEVEL, STREET_LEVEL, t)
      if (beyond.current) {
        beyond.current.visible = stage.down > 0.45
        beyond.current.position.y = mix(-62, 0, smooth(Math.max(0, stage.down * 1.8 - 0.8)))
      }
      stage.shadowsStale = true
    }
    if (stage.shadowsStale) {
      redrawShadows(gl)
      stage.shadowsStale = false
    }
  })

  return (
    <>
      <mesh ref={floor} geometry={SHEET} material={floorMaterial} position={[0, TABLE_LEVEL, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[900, 900, 1]} receiveShadow />
      <group visible={shown}>
        <mesh geometry={BOX} material={slabMaterial} position={[MID_X, -0.8, MID_Z]} scale={[WIDTH, 1.6, DEPTH]} receiveShadow castShadow />
        <mesh geometry={BOX} material={plinthMaterial} position={[MID_X, -2.42, MID_Z]} scale={[WIDTH + 1.6, 1.62, DEPTH + 1.6]} receiveShadow castShadow />
        <group ref={beyond} visible={false}>
          <WorldView world={BEYOND} ground={false} />
        </group>
      </group>
    </>
  )
}

interface ModelProps {
  shown: boolean
  byBasis: boolean
  shadowSize: number
  onReady: () => void
}

export function Model({ shown, byBasis, shadowSize, onReady }: ModelProps) {
  const ready = useRef(new Set<string>())
  const oneReady = useCallback(
    (day: string) => {
      ready.current.add(day)
      if (ready.current.size === 2) onReady()
    },
    [onReady],
  )
  const firstReady = useCallback(() => oneReady('first'), [oneReady])
  const secondReady = useCallback(() => oneReady('second'), [oneReady])

  return (
    <>
      <Light shadowSize={shadowSize} />
      <Surroundings shown={shown} />
      <group visible={shown}>
        <Day world={FIRST} plane={FIRST_DAY_PLANE} byBasis={byBasis} shown={() => stage.edgeX > EDGE_FROM + 0.05} onReady={firstReady} />
        <Day world={SECOND} plane={SECOND_DAY_PLANE} byBasis={byBasis} shown={() => stage.edgeX < EDGE_TO - 0.05} onReady={secondReady} />
        <DividingEdge />
      </group>
    </>
  )
}
