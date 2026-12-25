import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '../state/gameStore'
import { FIRST_DAY, SECOND_DAY, STORY, useVisitStore } from './visitStore'

const visit = () => useVisitStore.getState()

describe('moving through a visit', () => {
  beforeEach(() => {
    visit().startOver()
    visit().arrived()
    visit().begin()
  })

  it('goes down on whichever day shows more, and comes back up to the day last stood in', () => {
    visit().setEdge(0.3)
    visit().goDown()
    expect(useGameStore.getState().era).toBe(SECOND_DAY)
    expect(visit()).toMatchObject({ place: 'street', travelling: true })
    visit().arrived()
    useGameStore.getState().setEra(FIRST_DAY)
    visit().goUp()
    expect(visit()).toMatchObject({ place: 'table', travelling: true, edge: 1 })
  })

  it('keeps the edge on the table', () => {
    visit().setEdge(4)
    expect(visit().edge).toBe(1)
    visit().setEdge(-1)
    expect(visit().edge).toBe(0)
  })

  it('writes down what is opened, once, and brings it out from behind the edge', () => {
    visit().goTo(2)
    visit().openPoi('rubble')
    visit().close()
    visit().openPoi('rubble')
    expect(visit().edge).toBe(0)
    expect(useGameStore.getState().journal.entries.map((entry) => entry.poiId)).toEqual(['rubble'])
  })

  it('returns from a source to what cited it, and then to the story', () => {
    visit().openPoi('front')
    visit().open({ kind: 'source', id: 'C-12' })
    visit().close()
    expect(visit().sheet).toEqual({ kind: 'poi', id: 'front' })
    visit().close()
    expect(visit().sheet).toBeNull()
  })

  it('ignores a step that does not exist', () => {
    visit().goTo(2)
    visit().goTo(STORY.steps.length)
    expect(visit().step).toBe(2)
  })

  it('clears everything when asked to start again', () => {
    visit().openPoi('front')
    visit().answer('cleared', 'seen')
    visit().setNote('Something')
    visit().startOver()
    expect(visit()).toMatchObject({ begun: false, step: 0, answers: {}, note: '', sheet: null })
    expect(useGameStore.getState().journal.entries).toEqual([])
  })
})
