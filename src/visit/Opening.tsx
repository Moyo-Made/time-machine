import { useState } from 'react'
import { pictureOf } from '../content/pictures'
import { MATCH } from '../story/match'
import { hasSavedVisit, STORY, useVisitStore } from './visitStore'

const [asked, rest] = STORY.question.split(/(?<=,) /)

export function Opening({ ready, onPlay }: { ready: boolean; onPlay: () => void }) {
  const { begin, startOver } = useVisitStore.getState()
  const [earlier] = useState(hasSavedVisit)
  const playable = pictureOf(MATCH.picture)?.stood !== undefined

  const story = (
    <button type="button" className={earlier || !playable ? 'plate' : 'quiet'} onClick={begin} disabled={!ready} data-testid="begin">
      {earlier ? 'Go on where you left off' : 'Go straight to the story'}
    </button>
  )
  const game = playable && (
    <button type="button" className={earlier ? 'quiet' : 'plate'} onClick={onPlay} disabled={!ready} data-testid="play">
      {earlier ? 'Match the photograph' : 'Start looking'}
    </button>
  )

  return (
    <main className="opening" data-testid="opening">
      <p className="tag">{STORY.place}</p>
      <h1>
        {asked} <span>{rest}</span>
      </h1>
      <p>It stood on this corner on 1 August 2016. Seven weeks later it was gone. Work out what happened from the photographs, maps and papers.</p>
      <div className="row">
        {earlier ? story : game}
        {earlier ? game : story}
        {earlier && (
          <button
            type="button"
            className="quiet"
            disabled={!ready}
            onClick={() => {
              startOver()
              begin()
            }}
            data-testid="start-over"
          >
            Start again
          </button>
        )}
        <a className="quiet" href="?read">
          Read it without 3D
        </a>
      </div>
    </main>
  )
}
