import { useCallback, type KeyboardEvent, type PointerEvent } from 'react'
import { eraLabel } from '../era/eras'
import { CUT, edgeAt, EDGE_FROM, EDGE_TO, stage } from './stage/stage'
import { frontAt, usePin } from './stage/pins'
import { FIRST_DAY, SECOND_DAY, useVisitStore } from './visitStore'

const handlePoint = () => ({ x: stage.edgeX, y: useVisitStore.getState().part ? 8 : 1.6, z: CUT.maxZ + 0.4 })

/**
 * Moves the dividing edge: a slider that works with any pointer, a keyboard
 * or a screen reader, and a handle on the edge itself for whoever reaches for
 * it there.
 */
export function EdgeControl() {
  const edge = useVisitStore((state) => state.edge)
  const setEdge = useVisitStore((state) => state.setEdge)
  const pin = usePin('edge', handlePoint)

  const drag = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
      const x = frontAt(event.clientX, event.clientY)
      if (x !== null) setEdge((x - EDGE_FROM) / (EDGE_TO - EDGE_FROM))
    },
    [setEdge],
  )
  const snap = (event: KeyboardEvent) => {
    if (event.key === 'Home') setEdge(0)
    if (event.key === 'End') setEdge(1)
  }
  const parted = edgeAt(edge) > EDGE_FROM + 0.1 && edgeAt(edge) < EDGE_TO - 0.1

  return (
    <>
      <div className="pins">
        <div ref={pin} className="pin">
          <span
            className="edge-handle"
            aria-hidden
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={drag}
            data-testid="edge-handle"
          />
        </div>
      </div>
      <div className="edge" data-testid="edge">
        <button type="button" onClick={() => setEdge(1)} aria-pressed={edge === 1}>
          {eraLabel(FIRST_DAY)}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(edge * 100)}
          onChange={(event) => setEdge(Number(event.target.value) / 100)}
          onKeyDown={snap}
          aria-label="Where the two days meet"
          aria-valuetext={
            parted ? `${Math.round(edge * 100)} per cent ${eraLabel(FIRST_DAY)}, the rest ${eraLabel(SECOND_DAY)}` : eraLabel(edge > 0.5 ? FIRST_DAY : SECOND_DAY)
          }
          data-testid="edge-slider"
        />
        <button type="button" onClick={() => setEdge(0)} aria-pressed={edge === 0}>
          {eraLabel(SECOND_DAY)}
        </button>
      </div>
    </>
  )
}
