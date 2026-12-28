import { useEffect, useRef, useState } from 'react'
import { RECORDS, shortName } from '../content/records'
import { SOURCES, type SourceId } from '../content/sources'
import { CLUES, PARTS, type Page as CasePage } from '../story/case'
import { allFilled, isClosed, isDone, nextPart, openPage, unsupported, whyKey } from './casework'
import { Print } from './Print'
import { useVisitStore } from './visitStore'

export function CaseButton() {
  const count = useVisitStore((state) => state.clues.length)
  return (
    <button type="button" className="case-button" onClick={useVisitStore.getState().openFile} data-testid="open-file">
      Case file <span>{count}</span>
    </button>
  )
}

function Evidence({ id }: { id: SourceId }) {
  const source = SOURCES.find((candidate) => candidate.id === id)
  return (
    <div className="evidence" data-testid={`evidence-${id}`}>
      {source?.mayDisplay ? (
        <Print id={id} />
      ) : (
        <p>
          {RECORDS[id]?.shows} It is in copyright, so we cannot show it here.
        </p>
      )}
      {source && (
        <a href={source.address} target="_blank" rel="noreferrer">
          See the original
        </a>
      )}
    </div>
  )
}

function Clues({ clues }: { clues: readonly string[] }) {
  const [opened, setOpened] = useState<string | null>(null)
  const [record, setRecord] = useState<SourceId | null>(null)
  const found = CLUES.filter((clue) => clues.includes(clue.id))
  if (found.length === 0) return <p>Nothing yet. Stand where the photographer stood, and the first clue goes in here.</p>
  return (
    <ul className="clues">
      {found.map((clue) => (
        <li key={clue.id} data-testid={`clue-${clue.id}`}>
          <p>{clue.text}</p>
          <p className="small">
            From{' '}
            {clue.sources.map((id) => {
              const shown = opened === clue.id && record === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-expanded={shown}
                  onClick={() => {
                    setOpened(shown ? null : clue.id)
                    setRecord(id)
                  }}
                >
                  {shortName(id)}
                </button>
              )
            })}
          </p>
          {opened === clue.id && record && <Evidence id={record} />}
        </li>
      ))}
    </ul>
  )
}

const textOf = (options: readonly { readonly id: string; readonly text: string }[], id: string | undefined) => options.find((option) => option.id === id)?.text

function Written({ page }: { page: CasePage }) {
  const filled = useVisitStore((state) => state.filled)
  return (
    <section className="page" data-testid={`page-${page.id}`} data-closed>
      <h2>{page.title}</h2>
      <ol>
        {page.sentences.map(({ id, start, choices }) => (
          <li key={id}>
            <p>
              <strong>
                {start} {textOf(choices, filled[id])}.
              </strong>
            </p>
            <p className="small">We know from: {CLUES.find((clue) => clue.id === filled[whyKey(id)])?.name}</p>
          </li>
        ))}
      </ol>
      <p className="stamp" data-testid={`stamp-${page.id}`}>
        Holds up
      </p>
      <p>{page.close}</p>
    </section>
  )
}

function Unwritten({ page, clues }: { page: CasePage; clues: readonly string[] }) {
  const filled = useVisitStore((state) => state.filled)
  const { fill, closePage } = useVisitStore.getState()
  const [refusals, setRefusals] = useState(0)
  const [reply, setReply] = useState('')

  const check = () => {
    const wrong = unsupported(page, filled)
    if (!wrong) return closePage(page.id)
    setRefusals((count) => count + 1)
    setReply(refusals === 0 ? `This page does not hold up yet. ${wrong.again}` : `This page does not hold up yet. The trouble is in “${wrong.start}…”. ${wrong.again}`)
  }
  const set = (key: string, value: string) => {
    fill(key, value)
    setReply('')
  }

  return (
    <section className="page" data-testid={`page-${page.id}`} data-writing>
      <h2>{page.title}</h2>
      <p>Finish the three sentences. Each needs a clue behind it. They are checked together.</p>
      <ol>
        {page.sentences.map(({ id, start, choices }) => (
          <li key={id}>
            <label>
              {start}{' '}
              <select value={filled[id] ?? ''} onChange={(event) => set(id, event.target.value)} data-testid={`says-${id}`}>
                <option value="" disabled>
                  choose…
                </option>
                {choices.map((choice) => (
                  <option key={choice.id} value={choice.id}>
                    {choice.text}
                  </option>
                ))}
              </select>
            </label>
            <label>
              We know from{' '}
              <select value={filled[whyKey(id)] ?? ''} onChange={(event) => set(whyKey(id), event.target.value)} data-testid={`why-${id}`}>
                <option value="" disabled>
                  choose a clue…
                </option>
                {CLUES.filter((clue) => clues.includes(clue.id)).map((clue) => (
                  <option key={clue.id} value={clue.id}>
                    {clue.name}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ol>
      <button type="button" className="plate" disabled={!allFilled(page, filled)} onClick={check} data-testid="check-page">
        Check the page
      </button>
      <p role="status" className="verdict" data-testid="page-reply">
        {reply}
      </p>
    </section>
  )
}

/** Every clue found so far, and the sentences they have to support. */
export function CaseFile({ onLook, onStory }: { onLook: () => void; onStory: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const clues = useVisitStore((state) => state.clues)
  const closed = useVisitStore((state) => state.closed)
  const close = useVisitStore.getState().closeFile
  const next = nextPart(clues)
  const writing = openPage({ clues, closed })
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    if (closed.length > 0) element?.querySelector('[data-writing]')?.scrollIntoView()
    return () => element?.close()
    // Only on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <dialog ref={dialog} className="sheet file" aria-labelledby="file-title" onClose={(event) => !event.currentTarget.open && close()} data-testid="file">
      <header>
        <h1 id="file-title">Case file</h1>
        <p>What happened to Ilojo Bar, and how do we know?</p>
        <button type="button" className="case-button" onClick={close} data-testid="close-file">
          Close
        </button>
      </header>
      <div className="file-body">
        <section>
          <h2>Clues</h2>
          <Clues clues={clues} />
        </section>
        <div className="pages">
          {PARTS.filter(({ id }) => isDone(id, clues)).map(({ page }) =>
            closed.includes(page.id) ? <Written key={page.id} page={page} /> : <Unwritten key={page.id} page={page} clues={clues} />,
          )}
          <section className="page">
            {next ? (
              <>
                <h2>{next.page.title}</h2>
                <p>There is not enough here to write it yet.</p>
              </>
            ) : (
              <>
                <h2>{isClosed(closed) ? 'The case is closed' : 'Close the case'}</h2>
                <p>{isClosed(closed) ? 'Your statement is finished.' : 'You have every clue there is. Put them into one statement.'}</p>
              </>
            )}
            <div className="row">
              <button type="button" className={writing ? 'quiet' : 'plate'} onClick={onLook} data-testid="file-look">
                {clues.length === 0 ? 'Start looking' : next ? next.title : isClosed(closed) ? 'Read your statement' : 'Close the case'}
              </button>
              {clues.length > 0 && !writing && (
                <button type="button" className="quiet" onClick={onStory} data-testid="file-story">
                  {isClosed(closed) ? 'On to the story' : 'Skip to the story'}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  )
}
