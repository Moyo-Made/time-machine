import { useEffect, useRef, useState } from 'react'
import { DEEDS, PAPERS, RESTS, SHOWS_ONE, TRAILS, type Trail } from '../story/case'
import { allMarked, isDone, mismarked, span } from './casework'
import { CaseButton } from './CaseFile'
import { Choices } from './Choices'
import { useCheck } from './useCheck'
import { useVisitStore } from './visitStore'

const [FROM, TO] = [1840, 1920]
const along = (year: number) => `${((year - FROM) / (TO - FROM)) * 100}%`
const TRAIL_CLUES = TRAILS.map((trail) => trail.clue.id)

function Years({ papers }: { papers: boolean }) {
  const open = span(useVisitStore((state) => state.marks))
  return (
    <div className="years" aria-hidden>
      {papers && open && (
        <b style={{ left: along(open.from), width: `calc(${along(open.to)} - ${along(open.from)})` }} data-testid="band">
          <span>
            {open.from} to {open.to}
          </span>
        </b>
      )}
      {TRAILS.map((trail) => (
        <i key={trail.id} className={papers ? 'year year-weak' : 'year'} style={{ left: along(trail.year) }}>
          {trail.year}
        </i>
      ))}
      {papers && PAPERS.map((paper) => <u key={paper.id} style={{ left: along(paper.year) }} />)}
      <small>{FROM}</small>
      <small>{TO}</small>
    </div>
  )
}

/** One date, followed back a link at a time. */
function Follow({ trail, onChoose }: { trail: Trail; onChoose: () => void }) {
  const marked = useVisitStore((state) => state.marks[trail.id] !== undefined)
  const [followed, setFollowed] = useState(marked ? trail.links.length : 0)
  const end = followed === trail.links.length
  return (
    <li className="trail" data-testid={`trail-${trail.id}`}>
      <h2>{trail.label}</h2>
      <ol aria-live="polite">
        {trail.links.slice(0, followed).map((link) => (
          <li key={link}>{link}</li>
        ))}
      </ol>
      {end ? (
        <>
          <p className="ends">The trail ends here. What does the date rest on?</p>
          <Choices id={trail.id} ask={`What ${trail.label} rests on`} options={RESTS} onChoose={onChoose} />
        </>
      ) : (
        <button type="button" className="choice" onClick={() => setFollowed(followed + 1)} data-testid={`follow-${trail.id}`}>
          {followed === 0 ? 'Who says so?' : 'And where did that come from?'}
        </button>
      )}
    </li>
  )
}

/** Three dates that lead nowhere, then five papers that narrow it down. */
export function Age() {
  const marks = useVisitStore((state) => state.marks)
  const clues = useVisitStore((state) => state.clues)
  const { earn, openFile, toStory } = useVisitStore.getState()
  const followed = TRAIL_CLUES.every((id) => clues.includes(id))
  const done = isDone('age', clues)
  const trails = useCheck()
  const papers = useCheck()
  const heading = useRef<HTMLHeadingElement>(null)
  const top = useRef<HTMLElement>(null)
  useEffect(() => {
    top.current?.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [followed, done])
  const open = span(marks)

  const checkTrails = () => {
    const wrong = mismarked(TRAILS, marks)
    if (wrong) trails.refuse(wrong)
    else earn(TRAIL_CLUES)
  }
  const checkPapers = () => {
    const wrong = mismarked(PAPERS, marks)
    if (wrong) papers.refuse(wrong)
    else earn([DEEDS.id])
  }

  return (
    <main className="sheet age" ref={top} data-testid="age">
      <header>
        <h1 ref={heading} tabIndex={-1}>
          How old was it?
        </h1>
        <p>{done ? 'That holds up.' : followed ? 'Not one of those dates rests on a paper from the time. So try the papers.' : 'People give three dates. Follow each one back to where it came from.'}</p>
        <CaseButton />
      </header>
      <Years papers={followed} />

      {done ? (
        <section className="sorted" data-testid="age-done">
          <h2>Between 1903 and 1914</h2>
          <p>
            That is also what the 2021 thesis concludes. It is an answer with no exact year, because no paper says when it was built. And it says that whether the joining began
            before 1903 may never be known.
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
      ) : followed ? (
        <section className="tracing">
          <p>
            These are land papers, some with a sketch of the plot. Does each one show a single building yet? We have not seen them ourselves. This is what a 2021 thesis reports.
          </p>
          <ol className="papers">
            {PAPERS.map((paper) => (
              <li key={paper.id} data-testid={`paper-${paper.id}`}>
                <h2>{paper.year}</h2>
                <p>{paper.text}</p>
                <Choices id={paper.id} ask={`What the paper of ${paper.year} shows`} options={SHOWS_ONE} onChoose={papers.clear} />
              </li>
            ))}
          </ol>
          <p className="verdict" role="status" data-testid="papers-reply">
            {papers.reply || (open ? `So it became one building between ${open.from} and ${open.to}?` : '')}
          </p>
          <div className="row">
            <button type="button" className="plate" disabled={!allMarked(PAPERS, marks)} onClick={checkPapers} data-testid="check-papers">
              Check all five
            </button>
            <button type="button" className="quiet" onClick={toStory}>
              Skip to the story
            </button>
          </div>
        </section>
      ) : (
        <section className="tracing">
          <ul className="trails">
            {TRAILS.map((trail) => (
              <Follow key={trail.id} trail={trail} onChoose={trails.clear} />
            ))}
          </ul>
          <p className="verdict" role="status" data-testid="trails-reply">
            {trails.reply}
          </p>
          <div className="row">
            <button type="button" className="plate" disabled={!allMarked(TRAILS, marks)} onClick={checkTrails} data-testid="check-trails">
              Check all three
            </button>
            <button type="button" className="quiet" onClick={toStory}>
              Skip to the story
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
