import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { MathUtils } from 'three'
import type { PlayerPad } from '../../player/input'
import { useVisitStore } from '../visitStore'
import { turnTable, zoomTable } from './stage'

/** Dragging this far, in pixels, is a drag and not a click. */
const SLACK = 6
/** A finger or a drag covers less ground than a captured mouse, so it turns the view more. */
const DRAG_LOOK = 2.1

/**
 * Hands on the scene. At the table, one pointer turns the model and two move
 * closer or further. On the street a drag turns the head, and a click with a
 * mouse captures it.
 */
export function Hands({ pad }: { pad: PlayerPad }) {
  const element = useThree((three) => three.gl.domElement)

  useEffect(() => {
    const down = new Map<number, { x: number; y: number }>()
    let travelled = 0

    const spread = () => {
      const [a, b] = [...down.values()]
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
    }

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      if (down.size === 0) travelled = 0
      down.set(event.pointerId, { x: event.clientX, y: event.clientY })
      element.setPointerCapture(event.pointerId)
    }
    const onMove = (event: PointerEvent) => {
      const last = down.get(event.pointerId)
      if (!last || document.pointerLockElement) return
      const before = spread()
      const dx = event.clientX - last.x
      const dy = event.clientY - last.y
      down.set(event.pointerId, { x: event.clientX, y: event.clientY })
      travelled += Math.abs(dx) + Math.abs(dy)

      if (useVisitStore.getState().place === 'street') {
        // The scene is pulled, as a photograph would be, so the view turns the other way.
        pad.turn(-dx * DRAG_LOOK, -dy * DRAG_LOOK)
      } else if (down.size >= 2) {
        const after = spread()
        if (before > 0 && after > 0) zoomTable(before / after)
      } else {
        turnTable(-dx * 0.28, dy * 0.22)
      }
    }
    const onUp = (event: PointerEvent) => {
      if (!down.delete(event.pointerId)) return
      const { place, travelling, sheet } = useVisitStore.getState()
      const clicked = travelled < SLACK && event.pointerType === 'mouse'
      if (clicked && place === 'street' && !travelling && !sheet && !document.pointerLockElement) {
        // The browser may refuse, for example for a second after Esc. Dragging still works.
        Promise.resolve(element.requestPointerLock()).catch(() => {})
      }
    }
    const onCancel = (event: PointerEvent) => down.delete(event.pointerId)
    const onWheel = (event: WheelEvent) => {
      if (useVisitStore.getState().place !== 'table') return
      event.preventDefault()
      zoomTable(Math.exp(MathUtils.clamp(event.deltaY, -120, 120) * 0.0014))
    }
    const onLock = () => useVisitStore.getState().setMouseHeld(document.pointerLockElement === element)

    element.addEventListener('pointerdown', onDown)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerup', onUp)
    element.addEventListener('pointercancel', onCancel)
    element.addEventListener('wheel', onWheel, { passive: false })
    document.addEventListener('pointerlockchange', onLock)
    return () => {
      element.removeEventListener('pointerdown', onDown)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', onUp)
      element.removeEventListener('pointercancel', onCancel)
      element.removeEventListener('wheel', onWheel)
      document.removeEventListener('pointerlockchange', onLock)
      if (document.pointerLockElement === element) document.exitPointerLock()
    }
  }, [element, pad])

  return null
}
