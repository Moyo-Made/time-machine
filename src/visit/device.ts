import { useSyncExternalStore } from 'react'

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
/** The main pointer is a finger. */
export const useCoarsePointer = () => useMedia('(pointer: coarse)')

/** Whether this browser can draw the model at all. */
export function canDraw3D() {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null
  } catch {
    return false
  }
}

/** How finely things are drawn. What is shown never changes, only how sharply. */
export interface Quality {
  readonly pixels: number
  readonly shadows: number
}
export const QUALITY: readonly [Quality, Quality, Quality] = [
  { pixels: 1, shadows: 1024 },
  { pixels: 1.5, shadows: 2048 },
  { pixels: 2, shadows: 4096 },
]

export function firstQuality(): number {
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  if (memory <= 3 || navigator.hardwareConcurrency <= 2) return 0
  return window.matchMedia('(pointer: coarse)').matches ? 1 : 2
}

/** A frame slower than this, on average, for a few seconds means drawing less finely. */
export const TOO_SLOW_MS = 36
export const SLOW_SAMPLES = 5
