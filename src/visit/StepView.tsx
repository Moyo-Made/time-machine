import { shortName } from '../content/records'
import { SOURCES } from '../content/sources'
import { findPoi } from '../discovery/catalogue'
import { hasDiscovered } from '../discovery/journal'
import { eraLabel } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import { pictureOf } from '../content/pictures'
import { statementsOf } from './quotes'
import { Said } from './Said'
import { FIRST_DAY, SECOND_DAY, stepAt, STORY, useVisitStore } from './visitStore'
import { Weigh } from './Weigh'

const PARTS = [...new Set(STORY.steps.map((step) => step.part))]

export function StepView() {
  const index = useVisitStore((state) => state.step)
  const edge = useVisitStore((state) => state.edge)
  const journal = useGameStore((state) => state.journal)
  const { goTo, goDown, openPoi, open } = useVisitStore.getState()
  const step = stepAt(index)
  const said = statementsOf(step)
  const look = (step.look ?? []).flatMap((id) => findPoi(id)?.poi ?? [])

  return (
    <article data-testid={`step-${step.id}`}>
      <p className="when">
        {step.part}, {PARTS.indexOf(step.part) + 1} of {PARTS.length}
      </p>
      <h1>{step.title}</h1>
      <p className="lead">{step.lead}</p>

      {look.length > 0 && (
        <ul className="list" data-testid="look">
          {look.map((poi) => (
            <li key={poi.id}>
              <button type="button" onClick={() => openPoi(poi.id)}>
                {poi.title}
              </button>
              {hasDiscovered(journal, poi.id) && <small>read</small>}
            </li>
          ))}
        </ul>
      )}
      <Said statements={said} />

      {step.records && (
        <ul className="records" data-testid="records">
          {step.records.map((id) => {
            const picture = SOURCES.find((source) => source.id === id)?.mayDisplay ? pictureOf(id) : undefined
            return (
              <li key={id}>
                <button type="button" onClick={() => open({ kind: 'source', id })} data-testid={`open-${id}`}>
                  {picture ? <img src={picture.url} alt="" loading="lazy" /> : <span className="unshown">Not shown here</span>}
                  <span>{shortName(id)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {step.weighs && <Weigh />}

      <div className="row onward">
        {step.next && (
          <button type="button" className="press" onClick={() => goTo(index + 1)} data-testid="next">
            {step.next}
          </button>
        )}
        {step.shows === 'model' && (
          <button type="button" className="quiet" onClick={goDown} data-testid="go-down">
            Walk the street, {eraLabel(edge >= 0.5 ? FIRST_DAY : SECOND_DAY)}
          </button>
        )}
        {index > 0 && (
          <button type="button" className="quiet" onClick={() => goTo(index - 1)} data-testid="previous">
            Back
          </button>
        )}
      </div>
    </article>
  )
}
