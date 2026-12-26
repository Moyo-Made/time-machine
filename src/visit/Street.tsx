import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { eraLabel, nextEra, WORLDS } from '../era/eras'
import { performShift } from '../era/performShift'
import type { PlayerPad } from '../player/input'
import { DEFAULT_PLAYER_CONFIG as config } from '../player/movement'
import type { PlayerHandle } from '../player/PlayerController'
import { useGameStore } from '../state/gameStore'
import { useVisitStore } from './visitStore'

const REACH = 46

/** The left thumb's stick. Its position goes straight to the pad: nothing here re-renders while walking. */
export function Stick({ pad }: { pad: PlayerPad }) {
  const knob = useRef<HTMLElement>(null)

  const move = (event: PointerEvent<HTMLElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left - box.width / 2) / REACH
    const y = (event.clientY - box.top - box.height / 2) / REACH
    const length = Math.max(1, Math.hypot(x, y))
    pad.walk(-y / length, x / length)
    if (knob.current) knob.current.style.transform = `translate(${(x / length) * REACH}px, ${(y / length) * REACH}px)`
  }
  // Reading takes this away mid-step, so letting go must not depend on an event.
  useEffect(() => () => pad.walk(0, 0), [pad])
  const release = () => {
    pad.walk(0, 0)
    if (knob.current) knob.current.style.transform = ''
  }

  return (
    <div
      className="stick"
      aria-hidden
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        move(event)
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      data-testid="stick"
    >
      <i ref={knob} />
    </div>
  )
}

interface StreetProps {
  player: RefObject<PlayerHandle | null>
  pad: PlayerPad
  coarse: boolean
}

/** What can be done on the street, always as something to press, with its key beside it. */
export function Street({ player, pad, coarse }: StreetProps) {
  const era = useGameStore((state) => state.era)
  const focus = useGameStore((state) => state.focus)
  const mouseHeld = useVisitStore((state) => state.mouseHeld)
  const { goUp, openPoi } = useVisitStore.getState()
  const focused = WORLDS[era].pointsOfInterest.find((poi) => poi.id === focus)

  return (
    <div className="street" data-testid="street">
      <div className={focused ? 'aim aim-on' : 'aim'} aria-hidden />
      {!coarse && !mouseHeld && <p className="street-tip">Click the scene to look round with the mouse, or drag it</p>}
      {coarse && <Stick pad={pad} />}
      <div className="street-bar">
        {focused && (
          <button type="button" className="press" onClick={() => openPoi(focused.id)} data-testid="inspect">
            {!coarse && <kbd>E</kbd>} {focused.title}
          </button>
        )}
        <div className="row">
          <button
            type="button"
            className="quiet"
            onClick={() => player.current && performShift(player.current, config.radius)}
            data-testid="cross"
          >
            {!coarse && <kbd>T</kbd>} Go to {eraLabel(nextEra(era))}
          </button>
          <button type="button" className="quiet" onClick={goUp} data-testid="go-up">
            {!coarse && <kbd>B</kbd>} Back to the table
          </button>
        </div>
      </div>
    </div>
  )
}
