import { useState } from 'react'
import { shortName } from '../content/records'
import type { Verdict } from '../story/types'
import { NOTE_LIMIT } from './saved'
import { STORY, useVisitStore } from './visitStore'

const PLACES: readonly { verdict: Verdict; name: string }[] = [
  { verdict: 'seen', name: 'You can see it' },
  { verdict: 'reported', name: 'Someone reports it' },
  { verdict: 'unknown', name: 'It is not known' },
]
const nameOf = (verdict: Verdict) => PLACES.find((place) => place.verdict === verdict)!.name

/**
 * The end of the story. The visitor says how each sentence is known, and is
 * told where the records put it and why. Nothing is counted or scored.
 */
export function Weigh() {
  const answers = useVisitStore((state) => state.answers)
  const note = useVisitStore((state) => state.note)
  const { answer, setNote, open, goTo } = useVisitStore.getState()
  const [copied, setCopied] = useState(false)
  const done = STORY.claims.every((claim) => answers[claim.id])

  const share = async () => {
    const url = `${location.origin}${location.pathname}`
    try {
      if (navigator.share) await navigator.share({ title: 'Time Machine', text: STORY.question, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      }
    } catch {
      // They closed the share sheet, or the browser refused. Nothing to undo.
    }
  }

  return (
    <div data-testid="weigh">
      {STORY.claims.map((claim) => {
        const chosen = answers[claim.id]
        return (
          <fieldset key={claim.id} className="claim" data-testid={`claim-${claim.id}`}>
            <legend>{claim.text}</legend>
            <div className="choices">
              {PLACES.map(({ verdict, name }) => (
                <label key={verdict}>
                  <input type="radio" name={claim.id} checked={chosen === verdict} onChange={() => answer(claim.id, verdict)} />
                  <span>{name}</span>
                </label>
              ))}
            </div>
            {chosen && (
              <p role="status">
                {chosen === claim.verdict ? 'The records agree.' : `The records put it elsewhere: ${nameOf(claim.verdict).toLowerCase()}.`} {claim.why}{' '}
                <span className="cites">
                  {claim.sources.map((id) => (
                    <button key={id} type="button" onClick={() => open({ kind: 'source', id })}>
                      {shortName(id)}
                    </button>
                  ))}
                </span>
              </p>
            )}
          </fieldset>
        )
      })}

      {done && (
        <section className="ending" data-testid="ending">
          <h2>What will be left to look at?</h2>
          <p>
            The front of this building can be rebuilt because people photographed it and shared their photographs. Its rooms are left out, because the records used here barely show them.
          </p>
          <label htmlFor="note">{STORY.openQuestion}</label>
          <textarea id="note" rows={4} maxLength={NOTE_LIMIT} value={note} onChange={(event) => setNote(event.target.value)} />
          <p className="small">Kept in this browser only. Nobody else can read it.</p>
          <div className="row">
            <button type="button" className="press" onClick={share} data-testid="share">
              {copied ? 'Link copied' : 'Share this place'}
            </button>
            <button type="button" className="quiet" onClick={() => open({ kind: 'record' })}>
              See your record
            </button>
            <button type="button" className="quiet" onClick={() => goTo(2)}>
              Go back to 1 August
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
