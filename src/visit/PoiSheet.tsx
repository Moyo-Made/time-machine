import { CONNECTIONS, findPoi } from '../discovery/catalogue'
import { progress } from '../discovery/journal'
import { eraLabel } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import { Said } from './Said'
import { useVisitStore } from './visitStore'

export function PoiSheet({ id }: { id: string }) {
  const journal = useGameStore((state) => state.journal)
  const open = useVisitStore((state) => state.open)
  const found = findPoi(id)
  if (!found) return null
  const { poi, era } = found
  const connections = CONNECTIONS.filter((connection) => connection.between.includes(poi.id))

  return (
    <article data-testid={`poi-${id}`}>
      <p className="when">{eraLabel(era)}</p>
      <h2>{poi.title}</h2>
      <Said statements={poi.statements} />
      {connections.map((connection) => {
        const { found: seen, of } = progress(journal, connection)
        return seen === of ? (
          <p key={connection.id} className="linked" data-testid={`linked-${connection.id}`}>
            This completes a connection: {connection.title}.{' '}
            <button type="button" className="quiet" onClick={() => open({ kind: 'record' })}>
              Read it in your record
            </button>
          </p>
        ) : null
      })}
    </article>
  )
}
