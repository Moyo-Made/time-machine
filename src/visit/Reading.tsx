import { useEffect } from 'react'
import { idsCited, sourcesCited } from '../content/sources'
import { RECORDS } from '../content/records'
import { eraLabel, SITE_OF } from '../era/eras'
import { STORIES } from '../story/stories'
import type { Verdict } from '../story/types'
import { statementsOf } from './quotes'
import { Said } from './Said'
import { Mount, SourceFacts } from './SourceSheet'
import { FIRST_DAY, SECOND_DAY } from './visitStore'
import './visit.css'
import './reading.css'

const STORY = STORIES[0]
const VERDICT: Record<Verdict, string> = {
  seen: 'You can see it.',
  reported: 'Someone reports it.',
  unknown: 'It is not known.',
}
/** The model's own pictures, which are renders of the reconstruction and say so. */
const stills = import.meta.glob<string>('../stills/*.jpg', { eager: true, query: '?url', import: 'default' })
const still = (name: string) => stills[`../stills/${name}.jpg`]

function Still({ name, caption }: { name: string; caption: string }) {
  const url = still(name)
  if (!url) return null
  return (
    <figure className="still">
      <img src={url} alt="" width={1600} height={1000} loading="lazy" />
      <figcaption>Picture of the 3D model, not a photograph. {caption}</figcaption>
    </figure>
  )
}

/**
 * The whole story as a page: every statement, record and question, without
 * the model. For devices that cannot draw it, and for anyone who would rather
 * read.
 */
export function Reading({ reason }: { reason?: string }) {
  const site = SITE_OF[FIRST_DAY]
  const steps = STORY.steps.filter((step) => !step.weighs)
  const everything = [
    ...steps.flatMap(statementsOf),
    ...site.eras.flatMap((era) => era.world.pointsOfInterest.flatMap((poi) => [...poi.statements])),
  ]
  const shown = new Set([...idsCited(everything), ...steps.flatMap((step) => step.records ?? [])])

  useEffect(() => {
    document.documentElement.classList.add('scrolls')
    return () => document.documentElement.classList.remove('scrolls')
  }, [])

  return (
    <main className="reading" data-testid="reading">
      <header>
        <p className="wordmark">
          Time Machine <span>{STORY.place}</span>
        </p>
        {reason ? (
          <p className="small">{reason}</p>
        ) : (
          <p className="small">
            <a href={location.pathname}>Open the 3D model</a>
          </p>
        )}
      </header>
      <h1>{STORY.question}</h1>
      <p className="lead">{STORY.promise}</p>
      <Still name="both-days" caption={`Left of the yellow edge is ${eraLabel(FIRST_DAY)}; right of it is ${eraLabel(SECOND_DAY)}.`} />

      {steps.map((step) => {
        const statements = statementsOf(step)
        if (statements.length === 0) return null
        return (
          <section key={step.id}>
            <h2>{step.title}</h2>
            <Said statements={statements} linked={false} />
          </section>
        )
      })}

      {site.eras.map((era) => (
        <section key={era.id}>
          <h2>What there was to see on {era.label}</h2>
          <Still name={era.id === FIRST_DAY ? 'first-day' : 'second-day'} caption={`${era.label}.`} />
          {era.world.pointsOfInterest.map((poi) => (
            <article key={poi.id}>
              <h3>{poi.title}</h3>
              <Said statements={poi.statements} linked={false} />
            </article>
          ))}
        </section>
      ))}

      <section>
        <h2>How do we know?</h2>
        {STORY.claims.map((claim) => (
          <details key={claim.id}>
            <summary>{claim.text}</summary>
            <p>
              <strong>{VERDICT[claim.verdict]}</strong> {claim.why}
            </p>
          </details>
        ))}
        <p className="lead">{STORY.openQuestion}</p>
      </section>

      <section>
        <h2>The records</h2>
        {sourcesCited([...shown]).map((source) => (
          <article key={source.id} id={`source-${source.id}`} className="record">
            <h3>{RECORDS[source.id]?.short ?? source.title}</h3>
            <Mount source={source} />
            <SourceFacts source={source} />
          </article>
        ))}
      </section>
    </main>
  )
}
