import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { Euler, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { pictureOf, type Picture } from '../../content/pictures'
import { DEFAULT_PLAYER_CONFIG as config } from '../../player/movement'
import type { PlayerHandle } from '../../player/PlayerController'
import { findPoi } from '../../discovery/catalogue'
import { useGameStore } from '../../state/gameStore'
import { MATCH } from '../../story/match'
import type { TableView } from '../../story/types'
import { FIRST_DAY, stepAt, STORY, useVisitStore } from '../visitStore'
import { edgeAt, EDGE_FROM, EDGE_TO, lineUpFrame, mix, setEdgeX, smooth, stage } from './stage'

/** A long lens makes the table read as a model; the street is seen at a walker's angle. */
const TABLE_FOV = 26
const STREET_FOV = 70
const TRAVEL_SECONDS = 2
const SWEEP_METRES_PER_SECOND = EDGE_TO - EDGE_FROM
/** Half of what must fit in view at zoom 1, in metres. */
const HALF_WIDTH = 25.5
const HALF_HEIGHT = 14.5

const radians = MathUtils.degToRad
const UP = new Vector3(0, 1, 0)

interface CameraRigProps {
  player: RefObject<PlayerHandle | null>
  reducedMotion: boolean
}

function setLens(camera: PerspectiveCamera, fov: number, near = 0.1) {
  camera.near = near
  camera.fov = fov
  camera.updateProjectionMatrix()
}

/** A photograph is shown in a frame smaller than the window, so the window sees wider than it. */
function fovRound({ frame, stood }: Picture, size: { width: number; height: number }) {
  const framed = lineUpFrame(size.width, size.height, frame.width / frame.height)
  return MathUtils.radToDeg(2 * Math.atan((Math.tan(radians((stood?.fov ?? STREET_FOV) / 2)) * size.height) / framed.height))
}

const WEEKS_VIEW: TableView = { azimuth: -26, elevation: 28, zoom: 0.68, target: [0, 1, -1] }

function viewWanted(): TableView {
  const { begun, step, sheet, part } = useVisitStore.getState()
  if (part === 'weeks') return WEEKS_VIEW
  const view = begun ? stepAt(step).view : STORY.opening.view
  if (sheet?.kind !== 'poi') return view
  const target = findPoi(sheet.id)?.poi.target
  if (!target) return view
  const middle = [(target.minX + target.maxX) / 2, (target.minY + target.maxY) / 2, (target.minZ + target.maxZ) / 2] as const
  return { ...view, zoom: Math.min(view.zoom, 0.52), target: middle }
}

/**
 * Moves the camera: round the table, down to the street and back, and to where
 * a photographer stood. On the street it hands over to the player's own
 * controller, and does nothing.
 */
export function CameraRig({ player, reducedMotion }: CameraRigProps) {
  const size = useThree((three) => three.size)
  const camera = useThree((three) => three.camera) as PerspectiveCamera
  const now = useRef<{ azimuth: number; elevation: number; zoom: number; target: Vector3 } | null>(null)
  const shot = useRef<ReturnType<typeof pictureOf>>(undefined)
  const lastStep = useRef('')

  useEffect(() => () => camera.clearViewOffset(), [camera])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const visit = useVisitStore.getState()
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.2)

    // Every photograph that can be lined up shows the building standing, so the first day is behind it.
    // Otherwise the dividing edge follows the visitor's hand at the table, and sweeps past on the street.
    if (visit.place === 'table' || visit.lineUp) {
      const wanted = visit.lineUp ? EDGE_TO : edgeAt(visit.edge)
      const x = reducedMotion ? wanted : stage.edgeX + (wanted - stage.edgeX) * (1 - Math.exp(-dt * 11))
      setEdgeX(Math.abs(wanted - x) < 0.01 ? wanted : x)
    } else {
      const wanted = useGameStore.getState().era === FIRST_DAY ? EDGE_TO : EDGE_FROM
      const reach = reducedMotion ? Infinity : SWEEP_METRES_PER_SECOND * dt
      setEdgeX(stage.edgeX + MathUtils.clamp(wanted - stage.edgeX, -reach, reach))
    }

    const goal = visit.place === 'street' ? 1 : 0
    const reach = reducedMotion ? 1 : dt / TRAVEL_SECONDS
    stage.down += MathUtils.clamp(goal - stage.down, -reach, reach)
    if (visit.travelling && stage.down === goal) visit.arrived()

    // A new step forgets how the visitor had turned the table for the last one.
    const key = `${visit.begun}${visit.step}${visit.part}`
    if (lastStep.current !== key) {
      lastStep.current = key
      stage.orbit.azimuth = stage.orbit.elevation = 0
      stage.orbit.zoom = 1
    }

    const wanted = viewWanted()
    now.current ??= { azimuth: wanted.azimuth, elevation: wanted.elevation, zoom: wanted.zoom, target: new Vector3(...wanted.target) }
    const view = now.current
    view.azimuth += (wanted.azimuth + stage.orbit.azimuth - view.azimuth) * ease
    view.elevation += (MathUtils.clamp(wanted.elevation + stage.orbit.elevation, 4, 85) - view.elevation) * ease
    view.zoom += (wanted.zoom * stage.orbit.zoom - view.zoom) * ease
    view.target.lerp(goalTarget.set(...wanted.target), ease)

    if (visit.lineUp) shot.current = pictureOf(visit.lineUp)
    const liningUp = visit.lineUp && shot.current?.stood ? 1 : 0
    stage.lined += MathUtils.clamp(liningUp - stage.lined, -reach * 1.4, reach * 1.4)

    // While a photograph is held up, the street is seen at its height and through its lens.
    const held = visit.match ? pictureOf(MATCH.picture) : undefined
    const eyeHeight = held?.stood?.at[1] ?? config.eyeHeight
    const streetFov = held ? fovRound(held, size) : STREET_FOV

    if (stage.down === 1 && stage.lined === 0) {
      camera.position.setY(eyeHeight)
      if (camera.view?.enabled) camera.clearViewOffset()
      if (camera.fov !== streetFov) setLens(camera, streetFov)
      return
    }

    // Where the table camera stands: far enough back to fit the model in the part of the window left to it.
    const wide = Math.max(size.width - stage.inset.left, 1) / size.width
    const tall = Math.max(size.height - stage.inset.top - stage.inset.bottom, 1) / size.height
    const half = Math.tan(radians(TABLE_FOV / 2))
    const distance = view.zoom * Math.max(HALF_WIDTH / (half * camera.aspect * wide), HALF_HEIGHT / (half * tall))
    stage.distance = distance
    const down = smooth(stage.down)
    // Going down always goes by the front, whatever way the table was turned.
    const azimuth = radians(view.azimuth * (1 - down))
    const elevation = radians(view.elevation)
    tablePosition
      .set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation))
      .multiplyScalar(distance)
      .add(view.target)
    tableTurn.setFromRotationMatrix(matrix.lookAt(tablePosition, view.target, UP))

    position.copy(tablePosition)
    turn.copy(tableTurn)
    let fov = TABLE_FOV

    const walker = player.current?.getState()
    if (walker && down > 0) {
      position.lerp(streetPosition.set(walker.x, eyeHeight, walker.z), down)
      turn.slerp(streetTurn.setFromEuler(euler.set(walker.pitch, walker.yaw, 0, 'YXZ')), down)
      fov = mix(TABLE_FOV, streetFov, down)
    }

    const stood = shot.current?.stood
    const share = smooth(stage.lined)
    if (stood && share > 0) {
      position.lerp(photoPosition.set(...stood.at), share)
      turn.slerp(photoTurn.setFromEuler(euler.set(radians(stood.pitch), radians(stood.yaw), radians(stood.roll), 'YXZ')), share)
      fov = mix(fov, fovRound(shot.current!, size), share)
    }

    camera.position.copy(position)
    camera.quaternion.copy(turn)
    // Stand the model clear of the reading column.
    const aside = (1 - down) * (1 - share)
    const dx = (-stage.inset.left / 2) * aside
    const dy = ((stage.inset.bottom - stage.inset.top) / 2) * aside
    if (Math.abs(dx) + Math.abs(dy) > 0.5) camera.setViewOffset(size.width, size.height, dx, dy, size.width, size.height)
    else if (camera.view?.enabled) camera.clearViewOffset()
    // Nothing is near the table's camera, and a far model needs the depth to tell a road from its ground.
    setLens(camera, fov, down + share === 0 ? 1 : 0.1)
  })

  return null
}

const goalTarget = new Vector3()
const tablePosition = new Vector3()
const streetPosition = new Vector3()
const photoPosition = new Vector3()
const position = new Vector3()
const tableTurn = new Quaternion()
const streetTurn = new Quaternion()
const photoTurn = new Quaternion()
const turn = new Quaternion()
const euler = new Euler()
const matrix = new Matrix4()
