import { useEffect, type RefObject } from 'react'
import { isShortcut } from '../keys'
import type { PlayerHandle } from '../player/PlayerController'
import { useGameStore } from '../state/gameStore'
import { performShift } from './performShift'

/** T shifts the player to the other era. See performShift.ts for the rule it keeps. */
export function useShiftKey(player: RefObject<PlayerHandle | null>, radius: number) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'KeyT' || event.repeat || isShortcut(event)) return
      // A gameplay key: it does nothing unless the player has control.
      if (!useGameStore.getState().engaged || !player.current) return
      performShift(player.current, radius)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [player, radius])
}
