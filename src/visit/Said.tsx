import { idsCited } from '../content/sources'
import { shortName } from '../content/records'
import type { Inferred, Observed, Reported, Unknown } from '../world/types'
import { useVisitStore } from './visitStore'

type Statement = Observed | Inferred | Reported | Unknown

const KINDS = [
  { kind: 'observed', name: 'Seen in a record' },
  { kind: 'inferred', name: 'Worked out from the records' },
  { kind: 'reported', name: 'Reported' },
  { kind: 'unknown', name: 'Not known' },
] as const

/**
 * Statements under a plain heading for how each is known. What a statement
 * rests on is named in words and can be opened. `linked` is off where there is
 * nothing to open, as in the version for reading.
 */
export function Said({ statements, linked = true }: { statements: readonly Statement[]; linked?: boolean }) {
  return KINDS.map(({ kind, name }) => {
    const said = statements.filter((statement) => statement.kind === kind)
    if (said.length === 0) return null
    return (
      <div key={kind} className={`said said-${kind}`}>
        <h3>{name}</h3>
        <ul>
          {said.map((statement) => (
            <li key={statement.text}>
              {statement.text} <Cites statement={statement} linked={linked} />
            </li>
          ))}
        </ul>
      </div>
    )
  })
}

function Cites({ statement, linked }: { statement: Statement; linked: boolean }) {
  const open = useVisitStore((state) => state.open)
  const ids = idsCited([statement])
  if (ids.length === 0) return null
  return (
    <span className="cites">
      {ids.map((id) =>
        linked ? (
          <button key={id} type="button" onClick={() => open({ kind: 'source', id })}>
            {shortName(id)}
          </button>
        ) : (
          <a key={id} href={`#source-${id}`}>
            {shortName(id)}
          </a>
        ),
      )}
    </span>
  )
}
