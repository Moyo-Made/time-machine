import type { PlayerHandle } from '../player/PlayerController'
import { useGameStore } from '../state/gameStore'
import { eraLabel, nextEra } from './eras'
import { shiftPlayer } from './shift'

/**
 * Shifts the player to the other era.
 *
 * Invariant: every simulation frame sees one consistent set of era, player
 * position and surroundings. That holds because the era and the position are
 * changed together here, synchronously, inside one input handler that no frame
 * can interrupt, and because the controller looks up its surroundings from the
 * current era at the start of each frame rather than receiving them as props.
 *
 * What is seen and heard of a shift starts after it has been committed, and
 * only then. Nothing waits for it, so a shift can never be left half-done, and
 * a refused shift starts neither.
 */
export function performShift(handle: PlayerHandle, radius: number): 'shifted' | 'refused' {
  const { era, setEra, showNotice, markShift, markRefusal } = useGameStore.getState()

  const result = shiftPlayer(era, handle.getState(), radius)
  if (result.outcome === 'blocked') {
    showNotice(`Can't shift here: this spot is occupied in ${eraLabel(nextEra(era))}.`)
    // Answered differently from a shift that happened: no veil, another sound.
    markRefusal()
    return 'refused'
  }
  if (result.outcome === 'moved') handle.teleport(result.player.x, result.player.z)
  setEra(result.era)
  // The shift is done. What follows is only how it is shown and heard.
  markShift(result.era, performance.now())
  return 'shifted'
}
