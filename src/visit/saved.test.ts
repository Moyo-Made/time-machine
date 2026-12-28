import { describe, expect, it } from 'vitest'
import { discover, EMPTY_JOURNAL } from '../discovery/journal'
import { CLUES } from '../story/case'
import { ilojoStory as story } from '../story/ilojo'
import { CLOSING } from './casework'
import { EMPTY_VISIT, forgetVisit, formatVisit, NOTE_LIMIT, parseVisit, readVisit, writeVisit, type SavedVisit } from './saved'

const visit: SavedVisit = {
  begun: true,
  step: 3,
  journal: discover(discover(EMPTY_JOURNAL, 'front', 'ilojo-2016-08-01'), 'rubble', 'ilojo-2016-09-18'),
  answers: { cleared: 'seen', joined: 'unknown' },
  note: 'The sound of the market.',
  clues: ['stood', 'tape'],
  placed: { tape: 'hidden', figure: 'changed' },
  marks: { d1846: 'word', p1903: 'one', 'q-who': 'unknown' },
  filled: { tape: 'unknown', 'tape.why': 'tape' },
  closed: [],
}
const raw = (change: object) => JSON.stringify({ ...JSON.parse(formatVisit(visit)), ...change })

describe('a remembered visit', () => {
  it('comes back as it was', () => expect(parseVisit(formatVisit(visit), story)).toEqual(visit))

  it.each([null, '', '{', '[]', '7', '"text"', '{"version":99,"begun":true}'])('starts afresh from %j', (text) => {
    expect(parseVisit(text, story)).toEqual(EMPTY_VISIT)
  })

  it('drops what no longer exists and keeps the rest', () => {
    const read = parseVisit(raw({ found: ['front', 'gone', 7, 'front'], answers: { cleared: 'seen', gone: 'seen', joined: 'maybe' } }), story)
    expect(read.journal.entries.map((entry) => entry.poiId)).toEqual(['front'])
    expect(read.answers).toEqual({ cleared: 'seen' })
  })

  it('keeps only casework the case still has, and never a page that does not hold up', () => {
    const read = parseVisit(raw({ clues: ['tape', 'lost', 4], placed: { tape: 'lost', gone: 'same', door: 'hidden' }, filled: { tape: 'up', market: 'sang', 'tape.why': 'figure' }, closed: true }), story)
    expect(read).toMatchObject({ clues: ['tape'], placed: { door: 'hidden' }, filled: { tape: 'up' }, closed: [] })
    expect(parseVisit(raw({ marks: { d1846: 'one', p1903: 'one', gone: 'one' } }), story).marks).toEqual({ p1903: 'one' })
    expect(parseVisit(raw({ clues: undefined, placed: 3, filled: null, closed: 'yes' }), story)).toMatchObject({ clues: [], placed: {}, filled: {}, closed: [] })
  })

  it('still knows a page that was finished when there was only one', () => {
    const filled = { standing: 'stood', 'standing.why': 'stood', market: 'came', 'market.why': 'umbrellas', tape: 'unknown', 'tape.why': 'tape' }
    expect(parseVisit(raw({ clues: ['stood', 'umbrellas', 'tape'], filled, closed: true }), story).closed).toEqual(['first'])
  })

  it('remembers a closed case only while it holds up', () => {
    const clues = CLUES.map((clue) => clue.id)
    const marks = Object.fromEntries(CLOSING.case.map(({ id, answer }) => [id, answer]))
    const closed = ['dated', 'case']
    expect(parseVisit(raw({ clues, marks, closed }), story).closed).toEqual(closed)
    expect(parseVisit(raw({ clues, marks: { ...marks, 'c-who-proof': 'told' }, closed }), story).closed).toEqual(['dated'])
    expect(parseVisit(raw({ clues: clues.slice(1, 4), marks, closed }), story).closed).toEqual([])
  })

  it('keeps the step inside the story and the note inside its limit', () => {
    expect(parseVisit(raw({ step: 99 }), story).step).toBe(story.steps.length - 1)
    expect(parseVisit(raw({ step: -4 }), story).step).toBe(0)
    expect(parseVisit(raw({ step: 'two' }), story).step).toBe(0)
    expect(parseVisit(raw({ note: 'x'.repeat(NOTE_LIMIT + 5) }), story).note).toHaveLength(NOTE_LIMIT)
  })

  it('survives storage that is missing or forbidden', () => {
    const refuses = {
      getItem: () => { throw new Error('no') },
      setItem: () => { throw new Error('no') },
      removeItem: () => { throw new Error('no') },
    }
    for (const store of [null, refuses]) {
      expect(() => writeVisit(store, story, visit)).not.toThrow()
      expect(() => forgetVisit(store, story)).not.toThrow()
      expect(readVisit(store, story)).toEqual(EMPTY_VISIT)
    }
  })
})
