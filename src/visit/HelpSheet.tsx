import { BASIS_MEANING } from '../content/provenance'
import { claimsOf } from '../content/evidence'
import { eraLabel, WORLDS } from '../era/eras'
import { useGameStore } from '../state/gameStore'
import { FIRST_DAY, SECOND_DAY } from './visitStore'

const AT_THE_TABLE = [
  ['Turn the model', 'Drag, or use the arrow keys'],
  ['Move closer', 'Scroll or pinch, or press + and −'],
  ['Change day', 'Drag the yellow edge, or press T'],
]
const ON_THE_STREET = [
  ['Walk', 'W A S D or the arrow keys, or the left thumb'],
  ['Look', 'Click the scene and move the mouse, or drag'],
  ['Look closely', 'E, or the yellow button'],
  ['Change day', 'T, or the button that names the other day'],
  ['Go back to the table', 'B'],
]
const ANYWHERE = [
  ['Case file', 'C'],
  ['Your record', 'J'],
  ['What the model rests on', 'V'],
  ['Sound', 'M, and [ or ] for the volume'],
  ['Close', 'Esc'],
]

function Keys({ rows }: { rows: string[][] }) {
  return (
    <dl className="facts">
      {rows.map(([what, how]) => (
        <div key={what}>
          <dt>{what}</dt>
          <dd>{how}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The key to the colours, and how much of each day is of each kind. */
export function EvidenceKey() {
  const counts = (day: typeof FIRST_DAY, basis: string) => claimsOf(WORLDS[day]).filter((claim) => claim.evidence?.basis === basis).length
  return (
    <ul className="key" data-testid="evidence-key">
      {BASIS_MEANING.map(({ basis, name, meaning }) => (
        <li key={basis}>
          <i className={`swatch swatch-${basis}`} aria-hidden />
          <span>
            <strong>{name}</strong>: {meaning}.{' '}
            <small>
              {counts(FIRST_DAY, basis)} on {eraLabel(FIRST_DAY)}, {counts(SECOND_DAY, basis)} on {eraLabel(SECOND_DAY)}
            </small>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function HelpSheet() {
  const audio = useGameStore((state) => state.audio)
  const { toggleMute, changeVolume } = useGameStore.getState()
  return (
    <article data-testid="help">
      <h2>How to use this</h2>
      <h3 className="day">At the table</h3>
      <Keys rows={AT_THE_TABLE} />
      <h3 className="day">On the street</h3>
      <Keys rows={ON_THE_STREET} />
      <h3 className="day">Anywhere</h3>
      <Keys rows={ANYWHERE} />
      <h3 className="day">Sound</h3>
      <p className="row">
        <button type="button" className="quiet" onClick={toggleMute} aria-pressed={!audio.muted}>
          {audio.muted ? 'Turn sound on' : 'Turn sound off'}
        </button>
        <input
          type="range"
          min={0}
          max={10}
          value={Math.round(audio.volume * 10)}
          onChange={(event) => changeVolume(Number(event.target.value) - Math.round(audio.volume * 10))}
          aria-label="Volume"
        />
      </p>
      <p className="small">The sound is made in code. It is not a recording of any place.</p>
      <h3 className="day">What the model is</h3>
      <p>
        A simplified reconstruction of a real plot, from cited records. Sizes are estimates. Pale blocks stand for things that were there and are not reconstructed. Nobody is depicted, because no record here says who was present.
      </p>
      <EvidenceKey />
      <p>
        <a href="?read">Read the whole story as a page</a>, without the 3D model.
      </p>
      <p className="small">Outline of Nigeria: Natural Earth, public domain. Typefaces: Noto Serif Display and Noto Sans, SIL Open Font License.</p>
    </article>
  )
}
