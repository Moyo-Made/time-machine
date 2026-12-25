import { useState, useSyncExternalStore } from 'react'
import { pictureOf } from '../content/pictures'
import { SOURCES, type SourceId } from '../content/sources'
import { eraLabel } from '../era/eras'
import { lineUpFrame } from './stage/stage'
import { FIRST_DAY, useVisitStore } from './visitStore'

const onResize = (change: () => void) => {
  window.addEventListener('resize', change)
  return () => window.removeEventListener('resize', change)
}

/** A photograph over the model, from about where it was taken, to fade between the two. */
export function LineUp({ id }: { id: SourceId }) {
  const setLineUp = useVisitStore((state) => state.setLineUp)
  const [shown, setShown] = useState(60)
  const width = useSyncExternalStore(onResize, () => window.innerWidth)
  const height = useSyncExternalStore(onResize, () => window.innerHeight)
  const picture = pictureOf(id)
  const source = SOURCES.find((candidate) => candidate.id === id)
  if (!picture || !source) return null
  const frame = lineUpFrame(width, height, picture.frame.width / picture.frame.height)

  return (
    <section className="line-up" aria-label="Photograph and model compared" data-testid="lined-up">
      <div className="line-up-frame" style={frame}>
        <img src={picture.url} alt={picture.alt} style={{ opacity: shown / 100 }} />
      </div>
      <div className="line-up-bar">
        <label>
          <span>Model</span>
          <input type="range" min={0} max={100} value={shown} onChange={(event) => setShown(Number(event.target.value))} aria-label="How strongly the photograph shows over the model" />
          <span>Photograph</span>
        </label>
        <p>
          {source.attribution}. The model of {eraLabel(FIRST_DAY)} is behind it, from about where the camera stood. Matched by eye. The model’s minibuses and umbrellas are not placed from the photograph.
        </p>
        <button type="button" className="press" onClick={() => setLineUp(null)}>
          Back
        </button>
      </div>
    </section>
  )
}
