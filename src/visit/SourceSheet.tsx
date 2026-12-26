import { formatDate } from '../content/dates'
import { pictureOf } from '../content/pictures'
import { RECORDS } from '../content/records'
import { SOURCES, type Source, type SourceId } from '../content/sources'
import { useVisitStore } from './visitStore'

const LICENCE: Partial<Record<Source['rights'], { name: string; href: string }>> = {
  'cc-by-sa': { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'cc-by': { name: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
}

/** The photograph itself, or an empty mount saying why there is none and where to see it. */
export function Mount({ source }: { source: Source }) {
  const picture = pictureOf(source.id)
  if (source.mayDisplay && picture) {
    return (
      <figure className="mount">
        <a href={picture.url} target="_blank" rel="noreferrer">
          <img src={picture.url} width={picture.frame.width} height={picture.frame.height} alt={picture.alt} loading="lazy" />
        </a>
        <figcaption>{source.attribution}</figcaption>
      </figure>
    )
  }
  return (
    <div className="mount mount-empty" data-testid="empty-mount">
      <p>{source.mayDisplay ? 'This one is not in the collection here yet.' : 'We cannot show this here.'}</p>
      <p>{source.mayDisplay ? 'Its link is below.' : 'It is in copyright.'}</p>
    </div>
  )
}

export function SourceFacts({ source }: { source: Source }) {
  const note = RECORDS[source.id]
  const licence = LICENCE[source.rights]
  return (
    <>
      {note && <p>{note.shows}</p>}
      {note && (
        <div className="said said-unknown">
          <h3>What it cannot tell you</h3>
          <p>{note.cannotTell}</p>
        </div>
      )}
      <dl className="facts">
        <div>
          <dt>Title</dt>
          <dd>{source.title}</dd>
        </div>
        {source.creator && (
          <div>
            <dt>Made by</dt>
            <dd>{source.creator}</dd>
          </div>
        )}
        <div>
          <dt>Date</dt>
          <dd>
            {formatDate(source.date)}
            {source.date.note && <small>{source.date.note}</small>}
          </dd>
        </div>
        <div>
          <dt>Kept by</dt>
          <dd>{source.holder}</dd>
        </div>
        <div>
          <dt>Rights</dt>
          <dd>
            {licence ? (
              <a href={licence.href} target="_blank" rel="noreferrer">
                {licence.name}
              </a>
            ) : source.rights === 'public-domain' ? (
              'Public domain'
            ) : (
              'In copyright'
            )}
          </dd>
        </div>
      </dl>
      <p>
        <a href={source.address} target="_blank" rel="noreferrer">
          {source.mayDisplay ? 'See the original' : 'See it where it is kept'}
        </a>
      </p>
    </>
  )
}

export function SourceSheet({ id, canLineUp }: { id: SourceId; canLineUp: boolean }) {
  const setLineUp = useVisitStore((state) => state.setLineUp)
  const source = SOURCES.find((candidate) => candidate.id === id)
  if (!source) return null
  return (
    <article data-testid={`source-${id}`}>
      <h2>{RECORDS[id]?.short ?? source.title}</h2>
      <Mount source={source} />
      {canLineUp && pictureOf(id)?.stood && (
        <button type="button" className="press" onClick={() => setLineUp(id)} data-testid="line-up">
          Line it up with the model
        </button>
      )}
      <SourceFacts source={source} />
    </article>
  )
}
