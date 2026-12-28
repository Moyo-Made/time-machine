import { useEffect, useRef, useState } from 'react'
import { shortName } from '../content/records'
import { LINES, SEALS, WHENS } from '../story/case'
import { allMarked, CLOSING, isClosed, mismarked } from './casework'
import { CaseButton } from './CaseFile'
import { NOTE_LIMIT } from './saved'
import { useCheck } from './useCheck'
import { STORY, useVisitStore } from './visitStore'

const DATED = LINES.flatMap((line) => (line.when ? [{ ...line, when: line.when }] : []))
const whenOf = (id: string | undefined) => WHENS.find((when) => when.id === id)?.text

/** Put each date back where it belongs. */
function What({ onStory }: { onStory: () => void }) {
  const marks = useVisitStore((state) => state.marks)
  const { mark, settle } = useVisitStore.getState()
  const [picked, setPicked] = useState(() => DATED.find((line) => !marks[line.when.id])?.id ?? DATED[0]!.id)
  const check = useCheck()
  const current = DATED.find((line) => line.id === picked)!

  const put = (when: string) => {
    const now: Record<string, string> = { ...marks, [current.when.id]: when }
    // There is one of each date, so putting it here takes it from wherever it was.
    for (const line of DATED)
      if (line !== current && marks[line.when.id] === when) {
        mark(line.when.id, '')
        now[line.when.id] = ''
      }
    mark(current.when.id, when)
    check.clear()
    const next = DATED.find((line) => !now[line.when.id])
    if (next) setPicked(next.id)
  }
  const submit = () => {
    const wrong = mismarked(CLOSING.dated, marks)
    if (wrong) check.refuse(wrong)
    else settle('dated')
  }

  return (
    <section className="closing">
      <ol className="statement">
        {DATED.map((line) => (
          <li key={line.id}>
            {line.text}{' '}
            <button
              type="button"
              className="blank"
              aria-pressed={line.id === picked}
              aria-label={`${line.text}: ${whenOf(marks[line.when.id]) ?? 'no date yet'}`}
              onClick={() => setPicked(line.id)}
              data-testid={`blank-${line.id}`}
            >
              {whenOf(marks[line.when.id]) ?? 'when?'}
            </button>
          </li>
        ))}
      </ol>
      <div className="dates" role="group" aria-label={`A date for: ${current.text}`}>
        {WHENS.map(({ id, text }) => (
          <button key={id} type="button" className="choice" aria-pressed={marks[current.when.id] === id} data-used={DATED.some((line) => marks[line.when.id] === id)} onClick={() => put(id)} data-testid={`date-${id}`}>
            {text}
          </button>
        ))}
      </div>
      <p className="verdict" role="status" data-testid="closing-reply">
        {check.reply}
      </p>
      <div className="row">
        <button type="button" className="plate" disabled={!allMarked(CLOSING.dated, marks)} onClick={submit} data-testid="check-dates">
          Check the dates
        </button>
        <button type="button" className="quiet" onClick={onStory}>
          Skip to the story
        </button>
      </div>
    </section>
  )
}

/** Say how each line is known, and own up to the two that are not. */
function How({ onStory }: { onStory: () => void }) {
  const marks = useVisitStore((state) => state.marks)
  const { mark, settle } = useVisitStore.getState()
  const check = useCheck()
  const submit = () => {
    const wrong = mismarked(CLOSING.case, marks)
    if (wrong) check.refuse(wrong)
    else settle('case')
  }
  return (
    <section className="closing">
      <p>
        {SEALS.map(({ id, text, means }) => (
          <span key={id} className="seal-key">
            <strong>{text}:</strong> {means}.{' '}
          </span>
        ))}
      </p>
      <ol className="statement statement-sealing">
        {LINES.map((line) => (
          <li key={line.id}>
            <p>
              {line.text} {line.when && <strong>{whenOf(marks[line.when.id])}</strong>}
            </p>
            <div className="seals" role="group" aria-label={`How we know: ${line.text}`}>
              {SEALS.map(({ id, text }) => (
                <button
                  key={id}
                  type="button"
                  className="choice"
                  aria-pressed={marks[line.proof.id] === id}
                  onClick={() => {
                    mark(line.proof.id, id)
                    check.clear()
                  }}
                  data-testid={`seal-${line.id}-${id}`}
                >
                  {text}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <p className="verdict" role="status" data-testid="closing-reply">
        {check.reply}
      </p>
      <div className="row">
        <button type="button" className="plate" disabled={!allMarked(CLOSING.case, marks)} onClick={submit} data-testid="check-case">
          Close the case
        </button>
        <button type="button" className="quiet" onClick={onStory}>
          Skip to the story
        </button>
      </div>
    </section>
  )
}

function Statement({ onStory }: { onStory: () => void }) {
  const note = useVisitStore((state) => state.note)
  const { openFile, setNote } = useVisitStore.getState()
  return (
    <section className="closing" data-testid="statement">
      <ol className="statement report">
        {LINES.map((line) => {
          const seal = SEALS.find(({ id }) => id === line.proof.answer)!
          return (
            <li key={line.id}>
              <b className={`seal seal-${seal.id}`}>{seal.text}</b>
              <div>
                <p>
                  {line.text}
                  {line.when && ` ${whenOf(line.when.answer)}`}.
                </p>
                <p className="small">{line.sources.map(shortName).join('. ')}.</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="after">
        <p>Two of these lines say “not known”, and they belong here as much as the others. Anyone who finds a new record can start from them.</p>
        <label htmlFor="close-note">{STORY.openQuestion}</label>
        <textarea id="close-note" rows={3} maxLength={NOTE_LIMIT} value={note} onChange={(event) => setNote(event.target.value)} />
        <p className="small">Kept in this browser only. Nobody else can read it.</p>
        <div className="row">
          <button type="button" className="plate" onClick={onStory} data-testid="close-story">
            On to the story
          </button>
          <button type="button" className="quiet" onClick={openFile}>
            See the case file
          </button>
        </div>
      </div>
    </section>
  )
}

/** The question the case began with, answered in two steps: what happened, and how it is known. */
export function Close({ onStory }: { onStory: () => void }) {
  const closed = useVisitStore((state) => state.closed)
  const done = isClosed(closed)
  const dated = closed.includes('dated')
  const heading = useRef<HTMLHeadingElement>(null)
  const top = useRef<HTMLElement>(null)
  useEffect(() => {
    top.current?.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [dated, done])

  return (
    <main className="sheet close-case" ref={top} data-testid="close-case">
      <header>
        <h1 ref={heading} tabIndex={-1}>
          {done ? 'Case closed' : dated ? 'How do we know?' : 'What happened?'}
        </h1>
        <p>
          {done
            ? 'What happened to Ilojo Bar, and how we know.'
            : dated
              ? 'The dates hold up. Two lines have been added that no date can finish. Stamp every line.'
              : 'This is your statement, with the dates knocked out. Put them back. Two are left over.'}
        </p>
        <CaseButton />
      </header>
      {done ? <Statement onStory={onStory} /> : dated ? <How onStory={onStory} /> : <What onStory={onStory} />}
    </main>
  )
}
