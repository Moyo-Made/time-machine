import { hasDiscovered } from '../discovery/journal'
import { WORLDS } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import type { PointOfInterest } from '../world/types'
import { usePin } from './stage/pins'
import { edgeAt } from './stage/stage'
import { FIRST_DAY, SECOND_DAY, STORY, useVisitStore } from './visitStore'

/** A marker in the model, as a button. Its name shows when it is pointed at, reached with a key, or asked for by the story. */
function Marker({ poi, named, leftward, read }: { poi: PointOfInterest; named: boolean; leftward: boolean; read: boolean }) {
  const openPoi = useVisitStore((state) => state.openPoi)
  const pin = usePin(poi.id, () => ({ x: poi.marker.x, y: poi.marker.y + 0.4, z: poi.marker.z + 0.5 }))
  return (
    <div ref={pin} className="pin">
      <button
        type="button"
        className={`marker${named ? ' marker-named' : ''}${leftward ? ' marker-leftward' : ''}${read ? ' marker-read' : ''}`}
        onClick={() => openPoi(poi.id)}
        data-testid={`marker-${poi.id}`}
      >
        <i aria-hidden />
        <span>
          {poi.title}
          {read && <span className="unseen"> (already read)</span>}
        </span>
      </button>
    </div>
  )
}

/** Markers for whatever part of each day is showing. */
export function Markers() {
  const edge = useVisitStore((state) => state.edge)
  const step = useVisitStore((state) => state.step)
  const journal = useGameStore((state) => state.journal)
  const x = edgeAt(edge)
  const showing = [
    ...WORLDS[FIRST_DAY].pointsOfInterest.filter((poi) => poi.marker.x < x),
    ...WORLDS[SECOND_DAY].pointsOfInterest.filter((poi) => poi.marker.x > x),
  ]
  const asked = STORY.steps[step]!.look ?? []
  return (
    <div className="pins" data-testid="markers">
      {showing.map((poi) => (
        <Marker key={poi.id} poi={poi} named={asked.includes(poi.id)} leftward={asked.indexOf(poi.id) === 2} read={hasDiscovered(journal, poi.id)} />
      ))}
    </div>
  )
}
