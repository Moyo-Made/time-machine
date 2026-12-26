import { useEffect, useRef, useState } from 'react'
import { shortName } from '../content/records'
import { SOURCES, type SourceId } from '../content/sources'
import { CLUES, PAGE } from '../story/case'
import { allFilled, sorted, unsupported, whyKey } from './casework'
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
      <Print id={id} />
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

function Page({ clues, onStory }: { clues: readonly string[]; onStory: () => void }) {
  const filled = useVisitStore((state) => state.filled)
  const closed = useVisitStore((state) => state.closed)
  const { fill, closePage } = useVisitStore.getState()
  const [refusals, setRefusals] = useState(0)
  const [reply, setReply] = useState('')

  const check = () => {
    const wrong = unsupported(filled)
    if (!wrong) return closePage()
    setRefusals((count) => count + 1)
    setReply(refusals === 0 ? `This page does not hold up yet. ${wrong.again}` : `This page does not hold up yet. The trouble is in “${wrong.start}…”. ${wrong.again}`)
  }
  const set = (key: string, value: string) => {
    fill(key, value)
    setReply('')
  }

  return (
    <section className="page" data-testid="page" data-closed={closed}>
      <h2>Page one: the last weeks</h2>
      {!closed && <p>Finish the three sentences. Each needs a clue behind it. They are checked together.</p>}
      <ol>
        {PAGE.map(({ id, start, choices }) => (
          <li key={id}>
            <label>
              {start}{' '}
              <select value={filled[id] ?? ''} disabled={closed} onChange={(event) => set(id, event.target.value)} data-testid={`says-${id}`}>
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
              <select value={filled[whyKey(id)] ?? ''} disabled={closed} onChange={(event) => set(whyKey(id), event.target.value)} data-testid={`why-${id}`}>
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
      {closed ? (
        <>
          <p className="stamp" data-testid="stamp">
            Holds up
          </p>
          <p>
            You can now say three things about those two weeks, and how you know each one. One of them is that you cannot know. The rest of this file is not built yet, but the
            story goes on.
          </p>
          <button type="button" className="plate" onClick={onStory} data-testid="file-story">
            On to the story
          </button>
        </>
      ) : (
        <>
          <button type="button" className="plate" disabled={!allFilled(filled)} onClick={check} data-testid="check-page">
            Check the page
          </button>
          <p role="status" className="verdict" data-testid="page-reply">
            {reply}
          </p>
        </>
      )}
    </section>
  )
}

/** Every clue found so far, and the sentences they have to support. */
export function CaseFile({ onLook, onStory }: { onLook: () => void; onStory: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const clues = useVisitStore((state) => state.clues)
  const close = useVisitStore.getState().closeFile
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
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
        {sorted(clues) ? (
          <Page clues={clues} onStory={onStory} />
        ) : (
          <section className="page">
            <h2>Page one: the last weeks</h2>
            <p>There is not enough here to write it yet.</p>
            <button type="button" className="plate" onClick={onLook} data-testid="file-look">
              {clues.length > 0 ? 'What changed?' : 'Start looking'}
            </button>
          </section>
        )}
      </div>
    </dialog>
  )
}
