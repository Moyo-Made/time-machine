import { useState } from 'react'
import { shortName } from '../content/records'
import { idsCited, sourcesCited, type Citing } from '../content/sources'
import { findPoi } from '../discovery/catalogue'
import { unlocked } from '../discovery/journal'
import { eraLabel, SITE_OF } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import { Said } from './Said'
import { FIRST_DAY, useVisitStore } from './visitStore'

/** What the visitor has looked at, and what follows from it. Kept on their device. */
export function RecordSheet() {
  const journal = useGameStore((state) => state.journal)
  const { open, openPoi, startOver } = useVisitStore.getState()
  const [asking, setAsking] = useState(false)

  const site = SITE_OF[FIRST_DAY]
  const total = site.eras.reduce((sum, era) => sum + era.world.pointsOfInterest.length, 0)
  const here = journal.entries.filter((entry) => SITE_OF[entry.era] === site)
  const connections = unlocked(journal, site.connections)
  const cited: Citing[] = []
  for (const entry of here) cited.push(...(findPoi(entry.poiId)?.poi.statements ?? []))
  for (const connection of connections) cited.push(...connection.statements)
  const sources = sourcesCited(idsCited(cited))

  return (
    <article data-testid="record">
      <h2>Your record</h2>
      <p data-testid="record-count">
        {here.length === 0 ? 'Nothing yet. Open a yellow marker, and what you read is kept here.' : `You have looked closely at ${here.length} of ${total} things.`}
      </p>

      {site.eras.map((era) => {
        const entries = here.filter((entry) => entry.era === era.id)
        if (entries.length === 0) return null
        return (
          <section key={era.id}>
            <h3 className="day">{eraLabel(era.id)}</h3>
            <ul className="list">
              {entries.map(({ poiId }) => (
                <li key={poiId}>
                  <button type="button" onClick={() => openPoi(poiId)} data-testid={`record-${poiId}`}>
                    {findPoi(poiId)?.poi.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {connections.map((connection) => (
        <section key={connection.id} data-testid={`connection-${connection.id}`}>
          <h3 className="day">Connection: {connection.title}</h3>
          <Said statements={connection.statements} />
        </section>
      ))}

      {sources.length > 0 && (
        <section>
          <h3 className="day">What it rests on</h3>
          <ul className="list" data-testid="record-sources">
            {sources.map(({ id }) => (
              <li key={id}>
                <button type="button" onClick={() => open({ kind: 'source', id })}>
                  {shortName(id)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="aside">
        <p>This record is kept in this browser and sent nowhere.</p>
        {asking ? (
          <p className="row">
            <button type="button" className="press" onClick={startOver} data-testid="clear-confirm">
              Clear everything
            </button>
            <button type="button" className="quiet" onClick={() => setAsking(false)}>
              Keep it
            </button>
          </p>
        ) : (
          <button type="button" className="quiet" onClick={() => setAsking(true)} data-testid="clear">
            Clear my record and start again
          </button>
        )}
      </section>
    </article>
  )
}
