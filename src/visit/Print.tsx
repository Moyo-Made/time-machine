import { useState, type MouseEvent } from 'react'
import { pictureOf } from '../content/pictures'
import { SOURCES, type SourceId } from '../content/sources'
import type { Spot } from '../story/case'

const CLOSER = 3
const CLOSEST = 6

interface PrintProps {
  id: SourceId
  /** Somewhere to look closely at. Changing it moves the view there. */
  spot?: Spot | undefined
}

/** A photograph shown whole and credited, that can be looked at closely. */
export function Print({ id, spot }: PrintProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const [last, setLast] = useState(spot)
  if (last !== spot) {
    setLast(spot)
    setAt(null)
  }
  const picture = pictureOf(id)
  const source = SOURCES.find((candidate) => candidate.id === id)
  if (!picture || !source) return <p className="print-missing">This photograph is not in the collection here.</p>

  const box = at || spot?.picture !== id ? undefined : spot.box
  const scale = at ? CLOSER : box ? Math.min(CLOSEST, Math.max(1, Math.min(0.7 / (box[2] - box[0]), 0.7 / (box[3] - box[1])))) : 1
  const middle = at ?? (box ? { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2 } : { x: 0.5, y: 0.5 })
  const ratio = picture.frame.width / picture.frame.height

  const look = (event: MouseEvent<HTMLElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    setAt({ x: (event.clientX - left) / width, y: (event.clientY - top) / height })
  }

  return (
    <figure className="look">
      <div className="look-frame">
        <div
          className="look-sheet"
          style={{
            aspectRatio: ratio,
            width: `min(100cqw, ${100 * ratio}cqh)`,
            transform: `translate(${(0.5 - middle.x) * scale * 100}%, ${(0.5 - middle.y) * scale * 100}%) scale(${scale})`,
          }}
          onClick={look}
          data-testid={`look-${id}`}
          data-scale={scale.toFixed(1)}
        >
          <img src={picture.url} alt={picture.alt} />
          {box && (
            <i
              style={{
                left: `${box[0] * 100}%`,
                top: `${box[1] * 100}%`,
                width: `${(box[2] - box[0]) * 100}%`,
                height: `${(box[3] - box[1]) * 100}%`,
                borderWidth: 3 / scale,
              }}
            />
          )}
        </div>
        {at && (
          <button type="button" className="look-whole" onClick={() => setAt(null)}>
            See it whole
          </button>
        )}
      </div>
      <figcaption>{source.attribution}</figcaption>
    </figure>
  )
}
