import { useCallback, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { pictureOf } from '../content/pictures'
import { SOURCES } from '../content/sources'
import { eraLabel } from '../era/eras'
import type { PlayerPad } from '../player/input'
import { useGameStore } from '../state/gameStore'
import { MATCH } from '../story/match'
import { CaseButton } from './CaseFile'
import { judge, omissionAt } from './matching'
import { lineUpFrame } from './stage/stage'
import { Stick } from './Street'
import { FIRST_DAY, useVisitStore } from './visitStore'

const picture = pictureOf(MATCH.picture)
const source = SOURCES.find((candidate) => candidate.id === MATCH.picture)
/** A fingertip, in pixels. */
const FINGER = 22
const ELSEWHERE = 'Not one we have noted. Try the roofline, the left side or the street.'

const onResize = (change: () => void) => {
  window.addEventListener('resize', change)
  return () => window.removeEventListener('resize', change)
}

interface MatchProps {
  pad: PlayerPad
  coarse: boolean
  onLeave: (to: 'changed' | 'story') => void
}

/** Stand where a photographer stood, then find what the model leaves out of the photograph. */
export function Match({ pad, coarse, onLeave }: MatchProps) {
  const found = useVisitStore((state) => state.match) === 'found'
  const mouseHeld = useVisitStore((state) => state.mouseHeld)
  const width = useSyncExternalStore(onResize, () => window.innerWidth)
  const height = useSyncExternalStore(onResize, () => window.innerHeight)
  const [solid, setSolid] = useState(false)
  const [modelOnly, setModelOnly] = useState(false)
  const [spotted, setSpotted] = useState<readonly string[]>([])
  const [reply, setReply] = useState<{ name?: string; text: string }>({ text: 'Compare the two, then point at the photograph.' })
  const heading = useRef<HTMLHeadingElement>(null)

  const stood = picture?.stood
  const hint = useGameStore((state) => (stood && state.player ? judge(state.player, stood).hint : ''))
  const state = useGameStore((state) => (stood && state.player ? judge(state.player, stood).state : 'far'))
  const [refused, setRefused] = useState('')

  const tryHere = useCallback(() => {
    if (state !== 'here') return setRefused(hint)
    useVisitStore.getState().settleMatch()
    heading.current?.focus({ preventScroll: true })
  }, [state, hint])

  if (!picture || !stood || !source) return null
  const frame = lineUpFrame(width, height, picture.frame.width / picture.frame.height)

  const spot = (id: string) => {
    const omission = MATCH.omissions.find((candidate) => candidate.id === id)!
    setSpotted((before) => [...before.filter((other) => other !== id), id])
    setReply({ name: omission.name, text: omission.note })
  }
  const point = (event: MouseEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const omission = omissionAt(
      MATCH.omissions,
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
      { x: FINGER / box.width, y: FINGER / box.height },
    )
    if (omission) spot(omission.id)
    else setReply({ text: ELSEWHERE })
  }
  const next = MATCH.omissions.find((omission) => !spotted.includes(omission.id))

  return (
    <main className={`match ${found ? 'match-found' : 'match-seeking'}`} data-testid="match" data-state={found ? 'found' : state}>
      {/* The camera was tilted. The print is held at that tilt until the walker's own view is. */}
      <figure className="print" style={{ ...frame, rotate: found ? '0deg' : `${-stood.roll}deg` }}>
        <img
          src={picture.url}
          alt={picture.alt}
          style={{ opacity: found ? (modelOnly ? 0 : 1) : solid ? 1 : 0.5 }}
          onClick={found && !modelOnly ? point : undefined}
          data-testid="match-photo"
        />
        {found &&
          !modelOnly &&
          MATCH.omissions
            .filter((omission) => spotted.includes(omission.id))
            .flatMap((omission) =>
              omission.at.map(([left, top, right, bottom]) => (
                <i
                  key={`${omission.id}${left}`}
                  className={spotted.at(-1) === omission.id ? 'ring ring-now' : 'ring'}
                  style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${(right - left) * 100}%`, height: `${(bottom - top) * 100}%` }}
                />
              )),
            )}
        <figcaption>{source.attribution}</figcaption>
      </figure>

      <header className="match-top">
        <h1 ref={heading} tabIndex={-1}>
          {found ? 'What did the model leave out?' : 'Stand where they stood'}
        </h1>
        <p>
          {found
            ? 'This is about where the camera was. Point to something in the photograph that the model does not have.'
            : `This photograph was taken on ${eraLabel(FIRST_DAY)}. Walk until the street lines up with it.`}
        </p>
        {!found && !coarse && (
          <p className="small">
            <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> to walk. {mouseHeld ? 'Esc frees the mouse.' : 'Drag to look round, or click to look with the mouse.'}
          </p>
        )}
      </header>

      <CaseButton />
      {!found && coarse && <Stick pad={pad} />}

      <section className="match-bar">
        {found ? (
          <div className="match-reply" role="status" data-testid="match-reply">
            <p>
              {reply.name && <strong>{reply.name}. </strong>}
              {reply.text}
            </p>
            {spotted.length > 0 && (
              <p className="small" data-testid="match-count">
                {spotted.length} of the {MATCH.omissions.length} we have noted
              </p>
            )}
          </div>
        ) : (
          <p className="match-hint" role="status" data-testid="match-hint">
            {state === 'far' ? 'Far off' : state === 'close' ? 'Close' : 'That’s it'}.{' '}
            <span>
              {refused === hint && state !== 'here' ? 'Not yet. ' : ''}
              {hint}.
            </span>
          </p>
        )}

        <div className="row">
          {found ? (
            <>
              <button type="button" className="quiet" onClick={() => setModelOnly((only) => !only)} aria-pressed={modelOnly} data-testid="match-compare">
                {modelOnly ? 'Show the photograph' : 'Show the model'}
              </button>
              {next && (
                <button type="button" className="quiet" onClick={() => spot(next.id)} data-testid="match-help">
                  Show me one
                </button>
              )}
              <button type="button" className={spotted.length > 0 ? 'plate' : 'quiet'} onClick={() => onLeave('changed')} data-testid="match-done">
                {spotted.length > 0 ? 'What changed?' : 'Go on'}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="plate" id="match-here" onClick={tryHere} data-testid="match-here">
                This is the spot {!coarse && <kbd>Enter</kbd>}
              </button>
              <button type="button" className="quiet" id="match-fade" onClick={() => setSolid((was) => !was)} aria-pressed={solid} data-testid="match-fade">
                {solid ? 'See through it' : 'See it clearly'} {!coarse && <kbd>F</kbd>}
              </button>
              <button type="button" className="quiet" onClick={() => onLeave('story')} data-testid="match-leave">
                Skip to the story
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
