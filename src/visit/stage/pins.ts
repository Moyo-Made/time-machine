import { useCallback } from 'react'

// Labels and handles that belong to a point in the model but are ordinary
// HTML, so they can be read, tabbed to and pressed. The page draws them and
// registers each one here; every frame they are moved to where their point is.

interface Pin {
  element: HTMLElement
  at: () => { x: number; y: number; z: number }
}

export const pins = new Map<string, Pin>()

/** A ref callback that keeps an element over a point in the model. */
export function usePin(id: string, at: Pin['at']) {
  return useCallback(
    (element: HTMLElement | null) => {
      if (!element) return
      pins.set(id, { element, at })
      return () => {
        pins.delete(id)
      }
    },
    [id, at],
  )
}

type FindX = (clientX: number, clientY: number) => number | null
let findX: FindX | null = null
export const setFindX = (find: FindX | null) => {
  findX = find
}

/** Where along the front of the plinth a point on the screen is, in metres. */
export const frontAt = (clientX: number, clientY: number) => findX?.(clientX, clientY) ?? null
