import { useEffect, useRef, useState } from 'react'
import { DAYS, FINDINGS, type Placement } from '../story/case'
import { allPlaced, isDone, misplaced } from './casework'
import { CaseButton } from './CaseFile'
import { Print } from './Print'
import { useVisitStore } from './visitStore'

const PLACES: Record<Placement, string> = { changed: 'It changed', same: 'It is the same', hidden: 'We cannot see' }
const SIDES = ['before', 'after'] as const

/** Two photographs, two weeks apart: what changed, what did not, and what cannot be seen. */
export function Changed() {
  const placed = useVisitStore((state) => state.placed)
  const done = useVisitStore((state) => isDone('changed', state.clues))
  const { putIn, earn, openFile, toStory } = useVisitStore.getState()
  const [index, setIndex] = useState(() => Math.max(0, FINDINGS.findIndex(({ clue }) => !placed[clue.id])))
  const [shown, setShown] = useState({ before: 0, after: 0 })
  const [where, setWhere] = useState<string | null>(null)
  const [refusals, setRefusals] = useState(0)
  const [reply, setReply] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  const held = useRef<HTMLHeadingElement>(null)
  useEffect(() => held.current?.focus(), [done])

  const finding = FINDINGS[index]!
  const pointing = where === finding.clue.id
  const full = allPlaced(placed)

  const choose = (placement: Placement) => {
    const now = { ...placed, [finding.clue.id]: placement }
    putIn(finding.clue.id, placement)
    setReply('')
    const next = FINDINGS.findIndex(({ clue }) => !now[clue.id])
    if (next >= 0) setIndex(next)
  }
  const check = () => {
    const wrong = misplaced(placed)
    if (!wrong) return earn(FINDINGS.map(({ clue }) => clue.id))
    setRefusals((count) => count + 1)
    setReply(refusals === 0 ? `Not all of these hold up. ${wrong.again}` : `Not all of these hold up. Try “${wrong.ask}” again. ${wrong.again}`)
  }

  return (
    <main className="sheet changed" data-testid="changed">
      <header>
        <h1 ref={heading} tabIndex={-1}>
          What changed?
        </h1>
        <p>Two weeks lie between these photographs. Tap either one to look closer.</p>
        <CaseButton />
      </header>

      <div className="prints">
        {SIDES.map((side) => {
          const { label, pictures } = DAYS[side]
          const id = pointing ? finding[side].picture : pictures[shown[side]]!
          return (
            <section key={side} aria-label={label}>
              <p className="prints-day">
                <span className="tag">{label}</span>
                <button
                  type="button"
                  className="quiet"
                  onClick={() => {
                    setWhere(null)
                    setShown({ ...shown, [side]: 1 - pictures.findIndex((picture) => picture === id) })
                  }}
                >
                  The other one
                </button>
              </p>
              <Print key={id} id={id} spot={pointing ? finding[side] : undefined} />
            </section>
          )
        })}
      </div>

      {done ? (
        <section className="sorted" data-testid="sorted">
          <h2 ref={held} tabIndex={-1}>
            That holds up
          </h2>
          <p>
            Six clues are in the case file. Two of them end with “we cannot see”. The tape may have been there on 1 August or it may not. Not seeing a thing does not prove
            that it was gone.
          </p>
          <div className="row">
            <button type="button" className="plate" onClick={openFile} data-testid="write-up">
              Write it up
            </button>
            <button type="button" className="quiet" onClick={toStory}>
              Skip to the story
            </button>
          </div>
        </section>
      ) : (
        <section className="sorting">
          <div className="asked">
            <h2 data-testid="asked">{finding.ask}</h2>
            <div className="row" role="group" aria-label={`${finding.ask}: what happened to it?`}>
              {(Object.keys(PLACES) as Placement[]).map((placement) => (
                <button
                  key={placement}
                  type="button"
                  className="choice"
                  aria-pressed={placed[finding.clue.id] === placement}
                  onClick={() => choose(placement)}
                  data-testid={`place-${placement}`}
                >
                  {PLACES[placement]}
                </button>
              ))}
              <button type="button" className="quiet" aria-pressed={pointing} onClick={() => setWhere(pointing ? null : finding.clue.id)} data-testid="where">
                {pointing ? 'See both whole' : 'Show me where'}
              </button>
            </div>
          </div>
          <ol className="findings">
            {FINDINGS.map(({ clue }, at) => (
              <li key={clue.id}>
                <button type="button" aria-current={at === index} onClick={() => setIndex(at)} data-testid={`finding-${clue.id}`}>
                  {clue.name}
                  <small>{placed[clue.id] ? PLACES[placed[clue.id]!] : 'Not placed yet'}</small>
                </button>
              </li>
            ))}
          </ol>
          <p role="status" className="verdict" data-testid="sorting-reply">
            {reply}
          </p>
          <div className="row">
            <button type="button" className="plate" disabled={!full} onClick={check} data-testid="check-sorting">
              Check all six
            </button>
            <button type="button" className="quiet" onClick={toStory} data-testid="changed-leave">
              Skip to the story
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
