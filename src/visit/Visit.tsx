import { Canvas } from '@react-three/fiber'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { watchPlayer } from '../debug'
import { FocusProbe } from '../discovery/FocusProbe'
import { eraLabel, SURROUNDINGS, WORLDS } from '../era/eras'
import { createPad } from '../player/input'
import { DEFAULT_PLAYER_CONFIG as config } from '../player/movement'
import { PlayerController, type PlayerHandle } from '../player/PlayerController'
import { preloadModels } from '../render/models'
import { PerfProbe } from '../render/PerfProbe'
import { PoiMarkers } from '../render/PoiMarkers'
import { useGameStore, type PerfSample } from '../state/gameStore'
import { STOOD } from '../story/case'
import { MATCH } from '../story/match'
import { CaseFile } from './CaseFile'
import { Age } from './Age'
import { isClosed, nextPart, openPage } from './casework'
import { Changed } from './Changed'
import { Close } from './Close'
import { canDraw3D, firstQuality, QUALITY, SLOW_SAMPLES, TOO_SLOW_MS, useCoarsePointer, useReducedMotion } from './device'
import { EdgeControl } from './EdgeControl'
import { EvidenceKey, HelpSheet } from './HelpSheet'
import { LineUp } from './LineUp'
import { Markers } from './Markers'
import { Match } from './Match'
import { Opening } from './Opening'
import { PoiSheet } from './PoiSheet'
import { Reading } from './Reading'
import { RecordSheet } from './RecordSheet'
import { SourceSheet } from './SourceSheet'
import { Atlas } from './stage/Atlas'
import { CameraRig } from './stage/CameraRig'
import { Hands } from './stage/Hands'
import { Model } from './stage/Model'
import { PinKeeper } from './stage/PinKeeper'
import { Plan } from './stage/Plan'
import { stage } from './stage/stage'
import { StepView } from './StepView'
import { Street } from './Street'
import { useVisitKeys } from './useVisitKeys'
import { Weeks } from './Weeks'
import { FIRST_DAY, rememberVisit, stepAt, STORY, useVisitStore } from './visitStore'
import './visit.css'
import './danfo.css'
import './case.css'

preloadModels('ilojo-bar')
useGameStore.setState({ era: FIRST_DAY })

const spawn = WORLDS[FIRST_DAY].spawn
const getSurroundings = () => SURROUNDINGS[useGameStore.getState().era]
const drivesCamera = () => stage.down === 1 && useVisitStore.getState().lineUp === null
const turnsWithMouse = () => document.pointerLockElement !== null
const showsReadout = new URLSearchParams(location.search).has('perf')

export default function Visit() {
  const [drawable] = useState(canDraw3D)
  return drawable ? <Table /> : <Reading reason="This browser cannot draw the 3D model, so here is the whole story as a page." />
}

/** Draws less finely, a step at a time, on a device that cannot keep up. */
function useQuality(ready: boolean) {
  const [level, setLevel] = useState(firstQuality)
  const slow = useRef(0)
  const onSample = useCallback(
    (sample: PerfSample) => {
      useGameStore.getState().setPerf(sample)
      if (!ready || document.hidden) return
      slow.current = sample.frameMs > TOO_SLOW_MS ? slow.current + 1 : 0
      if (slow.current < SLOW_SAMPLES) return
      slow.current = 0
      setLevel((now) => Math.max(0, now - 1))
    },
    [ready],
  )
  return { quality: QUALITY[level]!, onSample }
}

function Table() {
  const player = useRef<PlayerHandle>(null)
  const [pad] = useState(createPad)
  const column = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)
  const [lost, setLost] = useState(false)
  const reducedMotion = useReducedMotion()
  const coarse = useCoarsePointer()
  const { quality, onSample } = useQuality(ready)

  const begun = useVisitStore((state) => state.begun)
  const stepIndex = useVisitStore((state) => state.step)
  const place = useVisitStore((state) => state.place)
  const travelling = useVisitStore((state) => state.travelling)
  const sheet = useVisitStore((state) => state.sheet)
  const under = useVisitStore((state) => state.under)
  const lineUp = useVisitStore((state) => state.lineUp)
  const match = useVisitStore((state) => state.match)
  const part = useVisitStore((state) => state.part)
  const file = useVisitStore((state) => state.file)
  const era = useGameStore((state) => state.era)
  const engaged = useGameStore((state) => state.engaged)
  const journal = useGameStore((state) => state.journal)
  const byBasis = useGameStore((state) => state.evidenceView)
  const notice = useGameStore((state) => state.notice)
  const { close, open } = useVisitStore.getState()

  useAudio()
  useVisitKeys(player)
  useEffect(rememberVisit, [])
  useEffect(() => {
    if (import.meta.env.DEV) return watchPlayer(player, config.radius)
  }, [])

  const walking = place === 'street' && !travelling && !sheet && !lineUp && !file && !part
  useEffect(() => {
    useGameStore.getState().setEngaged(walking)
    // Reading needs the mouse back.
    if (!walking && document.pointerLockElement) document.exitPointerLock()
  }, [walking])

  const step = stepAt(stepIndex)
  const onModel = part === 'weeks'
  const telling = begun && !match && !onModel
  const shows = telling ? step.shows : 'model'
  const reading = !lineUp && telling && (place === 'table' || sheet !== null)

  // The model stands clear of whatever the column covers.
  useLayoutEffect(() => {
    const element = column.current
    if (!element) {
      const title = document.querySelector('.opening h1')
      const text = document.querySelector('.opening h1 + p')
      const place = () => {
        const [width, height] = [window.innerWidth, window.innerHeight]
        const wide = width > Math.max(820, height)
        stage.inset = begun
          ? { left: 0, top: 0, bottom: 0 }
          : wide
            ? { left: width * (height < 480 ? 0.54 : 0.42), top: 0, bottom: 0 }
            : {
                left: 0,
                top: title?.getBoundingClientRect().bottom ?? 0,
                bottom: height - (text?.getBoundingClientRect().top ?? height) + height * 0.11,
              }
      }
      place()
      // The lettering changes size when its typeface arrives.
      const watcher = new ResizeObserver(place)
      if (title) watcher.observe(title)
      window.addEventListener('resize', place)
      return () => {
        watcher.disconnect()
        window.removeEventListener('resize', place)
      }
    }
    const measure = () => {
      const box = element.getBoundingClientRect()
      const besides = box.width < window.innerWidth * 0.7
      stage.inset = besides ? { left: box.right, top: 0, bottom: 0 } : { left: 0, top: 0, bottom: window.innerHeight - box.top }
    }
    measure()
    const watcher = new ResizeObserver(measure)
    watcher.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      watcher.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [reading, begun, onModel])

  useEffect(() => {
    stage.shadowsStale = true
  }, [shows, quality])

  // New reading starts at the top, and a screen reader is told of it.
  const readingKey = sheet ? `${sheet.kind}${'id' in sheet ? sheet.id : ''}` : `step${stepIndex}`
  useEffect(() => {
    column.current?.scrollTo(0, 0)
    if (begun) column.current?.focus({ preventScroll: true })
  }, [readingKey, begun])

  const play = useCallback(() => {
    const { x, z, yaw } = MATCH.start
    player.current?.teleport(x, z, yaw)
    useVisitStore.getState().startMatch()
  }, [])
  const leave = useCallback((to: 'changed' | 'story') => {
    player.current?.teleport(spawn.x, spawn.z, spawn.yaw)
    useVisitStore.getState().leaveMatch(to)
  }, [])

  /** To the next part of the case, whether or not the last one has been written up. */
  const goOn = useCallback(() => {
    const { clues, match, startPart, closeFile } = useVisitStore.getState()
    const next = nextPart(clues)
    if (next?.id === 'changed' && !clues.includes(STOOD.id)) {
      closeFile()
      if (!match) play()
    } else if (match) leave('changed')
    else startPart(next?.id ?? 'close')
  }, [play, leave])
  const resume = useCallback(() => {
    const state = useVisitStore.getState()
    if (openPage(state) || isClosed(state.closed)) state.openFile()
    else goOn()
  }, [goOn])

  const toStory = useCallback(() => {
    if (useVisitStore.getState().match) leave('story')
    useVisitStore.getState().toStory()
  }, [leave])

  const onReady = useCallback(() => setReady(true), [])
  if (lost) return <Reading reason="The 3D model stopped working on this device, so here is the whole story as a page." />

  return (
    <div className={`visit at-${place}${(begun || match) && !onModel ? '' : ' unbegun'}`} data-testid="visit" data-ready={ready}>
      <Canvas
        frameloop={part && !onModel ? 'never' : 'always'}
        shadows="percentage"
        dpr={[1, quality.pixels]}
        camera={{ fov: 26, near: 0.1, far: 900 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setLost(true))
        }}
        aria-label="Model of the corner of Tinubu Square. Everything it shows is also described in the text."
        role="img"
      >
        <PlayerController
          ref={player}
          spawn={spawn}
          getSurroundings={getSurroundings}
          enabled={engaged}
          config={config}
          onSnapshot={useGameStore.getState().setPlayer}
          drivesCamera={drivesCamera}
          turnsWithMouse={turnsWithMouse}
          pad={pad}
        />
        <CameraRig player={player} reducedMotion={reducedMotion} />
        <Model shown={shows === 'model'} byBasis={byBasis} shadowSize={quality.shadows} onReady={onReady} />
        <Atlas shown={shows === 'atlas'} />
        <Plan shown={shows === 'plan'} />
        {walking && !match && <PoiMarkers era={era} journal={journal} player={player} eyeHeight={config.eyeHeight} />}
        <FocusProbe player={player} eyeHeight={config.eyeHeight} />
        <Hands pad={pad} />
        <PinKeeper />
        <PerfProbe onSample={onSample} />
      </Canvas>

      <div key={`${begun}${shows}`} className="lift" aria-hidden />
      {!ready && <p className="waiting">Setting the table…</p>}

      {telling && <header className="bar">
        <p className="wordmark">
          Time Machine <span>{STORY.place}</span>
        </p>
        {place === 'street' && (
          <p className="today" data-testid="today">
            {eraLabel(era)}
          </p>
        )}
        {begun && !lineUp && (
          <nav aria-label="Tools">
            <button type="button" onClick={useVisitStore.getState().openFile} data-testid="open-file">
              Case file
            </button>
            <button type="button" onClick={() => open({ kind: 'record' })} data-testid="open-record">
              Your record
            </button>
            <button type="button" onClick={() => useGameStore.getState().toggleEvidenceView()} aria-pressed={byBasis} data-testid="evidence">
              Evidence
            </button>
            <button type="button" onClick={() => open({ kind: 'help' })} data-testid="open-help">
              Help
            </button>
          </nav>
        )}
      </header>}

      {!begun && !match && !onModel && <Opening ready={ready} onPlay={resume} />}
      {match && !travelling && <Match pad={pad} coarse={coarse} onLeave={leave} />}

      {telling && place === 'table' && !travelling && !lineUp && shows === 'model' && (
        <>
          <Markers />
          <EdgeControl />
        </>
      )}
      {telling && byBasis && !sheet && !lineUp && shows === 'model' && (
        <aside className="legend" aria-label="What the colours mean">
          <EvidenceKey />
        </aside>
      )}
      {walking && !match && <Street player={player} pad={pad} coarse={coarse} />}

      {reading && <div className="panel" aria-hidden />}
      {reading && (
        <main className="column" ref={column} tabIndex={-1} data-testid="column">
          {sheet && (
            <button type="button" className="quiet close" onClick={close} data-testid="close">
              {under ? 'Back' : place === 'street' ? 'Back to the street' : 'Back to the story'}
            </button>
          )}
          {sheet === null ? (
            <StepView />
          ) : sheet.kind === 'poi' ? (
            <PoiSheet id={sheet.id} />
          ) : sheet.kind === 'source' ? (
            <SourceSheet id={sheet.id} canLineUp={shows === 'model'} />
          ) : sheet.kind === 'record' ? (
            <RecordSheet />
          ) : (
            <HelpSheet />
          )}
        </main>
      )}
      {lineUp && !match && <LineUp id={lineUp} />}

      {part === 'changed' && <Changed />}
      {part === 'age' && <Age />}
      {part === 'close' && <Close onStory={toStory} />}
      {onModel && <Weeks column={column} onStory={toStory} />}
      {file && <CaseFile onLook={goOn} onStory={toStory} />}

      <p key={notice?.id} className={match ? 'notice notice-case' : 'notice'} role="status">
        {part ? '' : notice?.text}
      </p>
      {showsReadout && <Readout />}
    </div>
  )
}

function Readout() {
  const perf = useGameStore((state) => state.perf)
  if (!perf) return null
  return (
    <p className="readout" data-testid="perf">
      {perf.fps.toFixed(0)} fps, {perf.frameMs.toFixed(1)} ms, {perf.drawCalls} draw calls, {perf.triangles.toLocaleString('en')} triangles
    </p>
  )
}
