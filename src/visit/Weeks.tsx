import { useEffect, useRef, useState, type RefObject } from 'react'
import { SOURCES } from '../content/sources'
import { findPoi } from '../discovery/catalogue'
import { FINDS, PROOFS, WEEKS_CLUES, type Find } from '../story/case'
import { allMarked, isDone, mismarked, QUESTIONS } from './casework'
import { CaseButton } from './CaseFile'
import { Choices } from './Choices'
import { EdgeControl } from './EdgeControl'
import { Print } from './Print'
import { usePin } from './stage/pins'
import { edgeAt } from './stage/stage'
import { useCheck } from './useCheck'
import { FIRST_DAY, useVisitStore } from './visitStore'

const PLACES = FINDS.map((find) => ({ find, ...findPoi(find.poi)! }))
const ACCOUNT = SOURCES.find((source) => source.id === 'W-2016')!

function Mark({ place: { find, poi }, found, current, onPick }: { place: (typeof PLACES)[number]; found: boolean; current: boolean; onPick: () => void }) {
  const pin = usePin(`find-${find.poi}`, () => ({ x: poi.marker.x, y: poi.marker.y + 0.4, z: poi.marker.z + 0.5 }))
  return (
    <div ref={pin} className="pin">
      <button type="button" className="find" aria-current={current} aria-label={found ? find.name : 'Something to look at'} onClick={onPick} data-testid={`find-${find.poi}`}>
        {found ? '✓' : '?'}
      </button>
    </div>
  )
}

function Card({ find, onChoose }: { find: Find; onChoose: () => void }) {
  return (
    <section className="card" data-testid={`card-${find.poi}`}>
      <h2 tabIndex={-1}>{find.name}</h2>
      {find.picture && <Print id={find.picture} />}
      <dl>
        {find.records.map(({ from, says }) => (
          <div key={from}>
            <dt>{from}</dt>
            <dd>{says}</dd>
          </div>
        ))}
      </dl>
      {!find.picture && (
        <p className="small">
          The ten photographs are in copyright, so we cannot show them here.{' '}
          <a href={ACCOUNT.address} target="_blank" rel="noreferrer">
            See them where they were published
          </a>
        </p>
      )}
      {find.questions.map(({ id, ask }) => (
        <div key={id} className="judging">
          <h3>{ask}</h3>
          <Choices id={id} ask={ask} options={PROOFS} onChoose={onChoose} />
        </div>
      ))}
    </section>
  )
}

/** The same ground on two days, on the model. Find what is there, then say what the records prove. */
export function Weeks({ column, onStory }: { column: RefObject<HTMLElement | null>; onStory: () => void }) {
  const marks = useVisitStore((state) => state.marks)
  const edge = useVisitStore((state) => state.edge)
  const done = useVisitStore((state) => isDone('weeks', state.clues))
  const { earn, openFile, setEdge } = useVisitStore.getState()
  const [found, setFound] = useState<readonly string[]>(() => FINDS.filter((find) => find.questions.some(({ id }) => marks[id])).map((find) => find.poi))
  const [picked, setPicked] = useState<string | null>(null)
  const check = useCheck()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [done])
  useEffect(() => {
    if (!picked) return
    const title = column.current?.querySelector<HTMLElement>('.card h2')
    title?.focus({ preventScroll: true })
    column.current?.scrollTo(0, 0)
  }, [picked, column])

  const x = edgeAt(edge)
  const inView = ({ era, poi }: (typeof PLACES)[number]) => (era === FIRST_DAY ? poi.marker.x < x : poi.marker.x > x)
  const find = FINDS.find((candidate) => candidate.poi === picked)

  const pick = (poi: string) => {
    const place = PLACES.find((candidate) => candidate.find.poi === poi)!
    if (!inView(place)) setEdge(place.era === FIRST_DAY ? 1 : 0)
    setFound((now) => (now.includes(poi) ? now : [...now, poi]))
    setPicked(poi)
  }
  const submit = () => {
    const wrong = mismarked(QUESTIONS, marks)
    if (wrong) check.refuse(wrong)
    else {
      setPicked(null)
      earn(WEEKS_CLUES.map((clue) => clue.id))
    }
  }
  const hidden = FINDS.find((candidate) => !found.includes(candidate.poi))

  return (
    <>
      <div className="pins">
        {!done && PLACES.filter(inView).map((place) => <Mark key={place.find.poi} place={place} found={found.includes(place.find.poi)} current={picked === place.find.poi} onPick={() => pick(place.find.poi)} />)}
      </div>
      <EdgeControl />
      <div className="weeks-case">
        <CaseButton />
      </div>
      <div className="panel weeks-panel" aria-hidden />
      <main className="column sheet weeks" ref={column} data-testid="weeks">
        <h1 ref={heading} tabIndex={-1}>
          Seven weeks
        </h1>
        {done ? (
          <section className="sorted" data-testid="weeks-done">
            <h2>That holds up</h2>
            <p>The photographs show that the building was gone by 18 September. The day it came down is reported, and not shown. Who was responsible is not settled.</p>
            <button type="button" className="plate" onClick={openFile} data-testid="write-up">
              Write it up
            </button>
            <button type="button" className="quiet" onClick={onStory}>
              Skip to the story
            </button>
          </section>
        ) : (
          <>
            {find ? (
              <Card key={find.poi} find={find} onChoose={check.clear} />
            ) : (
              <p>1 August is to the left of the edge, and 18 September to its right. Drag the edge across the plot. Press each mark you uncover.</p>
            )}
            <ul className="found" aria-label="What you have found">
              {FINDS.filter((candidate) => found.includes(candidate.poi)).map((candidate) => (
                <li key={candidate.poi}>
                  <button type="button" aria-current={candidate.poi === picked} onClick={() => pick(candidate.poi)}>
                    {candidate.name}
                    <small>{allMarked(candidate.questions, marks) ? 'Judged' : 'Not judged yet'}</small>
                  </button>
                </li>
              ))}
            </ul>
            <p className="small" data-testid="found-count">
              {found.length} of {FINDS.length} found.{' '}
              {hidden && (
                <button type="button" className="quiet" onClick={() => pick(hidden.poi)} data-testid="show-one">
                  Show me one
                </button>
              )}
            </p>
            <p className="verdict" role="status" data-testid="weeks-reply">
              {check.reply}
            </p>
            <div className="row">
              <button type="button" className="plate" disabled={!allMarked(QUESTIONS, marks)} onClick={submit} data-testid="check-weeks">
                Check them all
              </button>
              <button type="button" className="quiet" onClick={onStory} data-testid="weeks-leave">
                Skip to the story
              </button>
            </div>
          </>
        )}
      </main>
    </>
  )
}
