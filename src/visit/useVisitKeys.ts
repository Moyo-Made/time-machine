import { useEffect, type RefObject } from 'react'
import { describeAudio } from '../audio/settings'
import { OCCLUDERS } from '../discovery/catalogue'
import { findFocus } from '../discovery/focus'
import { WORLDS } from '../era/eras'
import { performShift } from '../era/performShift'
import { isShortcut } from '../keys'
import { DEFAULT_PLAYER_CONFIG as config } from '../player/movement'
import type { PlayerHandle } from '../player/PlayerController'
import { useGameStore } from '../state/gameStore'
import { turnTable, zoomTable } from './stage/stage'
import { useVisitStore } from './visitStore'

const typing = (target: EventTarget | null) =>
  target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && target.type !== 'radio')

/** Does what the button on screen does, for a hand whose mouse is captured. */
const press = (id: string) => document.getElementById(id)?.click()

/** Keys that keep working while held. */
const HELD: Record<string, () => void> = {
  ArrowLeft: () => turnTable(-4, 0),
  ArrowRight: () => turnTable(4, 0),
  ArrowUp: () => turnTable(0, 3),
  ArrowDown: () => turnTable(0, -3),
  Equal: () => zoomTable(0.92),
  NumpadAdd: () => zoomTable(0.92),
  Minus: () => zoomTable(1.08),
  NumpadSubtract: () => zoomTable(1.08),
}

export function useVisitKeys(player: RefObject<PlayerHandle | null>) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isShortcut(event)) return
      const visit = useVisitStore.getState()
      const game = useGameStore.getState()

      // The file closes itself on Escape, and has its own fields to type in.
      if (visit.file) return
      if (event.code === 'KeyC' && !event.repeat && !typing(event.target) && (visit.begun || visit.match || visit.part)) {
        visit.openFile()
        return
      }
      if (visit.part) {
        // The model is in use, and its own controls answer to these keys themselves.
        if (visit.part !== 'weeks' || !(event.target === document.body || event.target instanceof HTMLHeadingElement)) return
        const turns = HELD[event.code]
        if (turns) event.preventDefault()
        turns?.()
        if (event.code === 'KeyT' && !event.repeat) visit.setEdge(visit.edge > 0.5 ? 0 : 1)
        return
      }

      if (event.code === 'Escape' && !event.repeat) {
        if (visit.match) return
        if (visit.lineUp) visit.setLineUp(null)
        else if (visit.sheet) visit.close()
        return
      }
      if (typing(event.target)) return
      if (visit.match) {
        // A button that has the focus answers to Enter by itself.
        if (event.repeat || event.target instanceof HTMLButtonElement) return
        if (event.code === 'Enter') press('match-here')
        if (event.code === 'KeyF') press('match-fade')
        return
      }
      if (!visit.begun) return

      const turning = HELD[event.code]
      if (turning && visit.place === 'table' && event.target === document.body) {
        event.preventDefault()
        turning()
        return
      }
      if (event.repeat) return

      const walking = game.engaged && player.current
      switch (event.code) {
        case 'KeyT':
          if (walking) performShift(walking, config.radius)
          else if (visit.place === 'table' && !visit.lineUp) visit.setEdge(visit.edge > 0.5 ? 0 : 1)
          break
        case 'KeyE':
          if (visit.sheet) visit.close()
          else if (walking) {
            // Worked out now, from the live player and the era as it is this instant.
            const focus = findFocus(
              { ...walking.getState(), eyeHeight: config.eyeHeight },
              WORLDS[game.era].pointsOfInterest,
              OCCLUDERS[game.era],
              game.focus,
            )
            if (focus) visit.openPoi(focus)
          }
          break
        case 'KeyB':
          if (walking) visit.goUp()
          break
        case 'KeyJ':
          if (visit.sheet?.kind === 'record') visit.close()
          else visit.open({ kind: 'record' })
          break
        case 'KeyV':
          game.toggleEvidenceView()
          break
        case 'KeyM':
        case 'BracketLeft':
        case 'BracketRight':
          if (event.code === 'KeyM') game.toggleMute()
          else game.changeVolume(event.code === 'BracketRight' ? 1 : -1)
          game.showNotice(describeAudio(useGameStore.getState().audio))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [player])
}
