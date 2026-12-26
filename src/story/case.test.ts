import { describe, expect, it } from 'vitest'
import { pictureOf } from '../content/pictures'
import { SOURCES } from '../content/sources'
import { allFilled, allPlaced, misplaced, unsupported, whyKey } from '../visit/casework'
import { CLUES, DAYS, FINDINGS, PAGE } from './case'

const rightly = Object.fromEntries(FINDINGS.map(({ clue, placement }) => [clue.id, placement]))
const written = Object.fromEntries(PAGE.flatMap(({ id, answer, because }) => [[id, answer], [whyKey(id), because[0]!]]))

describe('the case', () => {
  it('rests every clue on records that exist', () => {
    const known = SOURCES.map((source) => source.id)
    for (const clue of CLUES) {
      expect(clue.sources.length, clue.id).toBeGreaterThan(0)
      for (const id of clue.sources) expect(known).toContain(id)
    }
    expect(new Set(CLUES.map((clue) => clue.id)).size).toBe(CLUES.length)
  })

  it('points at pictures that may be shown, on the right day', () => {
    for (const { clue, before, after } of FINDINGS)
      for (const [spot, day] of [[before, DAYS.before], [after, DAYS.after]] as const) {
        expect(day.pictures as readonly string[]).toContain(spot.picture)
        expect(clue.sources).toContain(spot.picture)
        expect(pictureOf(spot.picture)).toBeDefined()
        expect(SOURCES.find((source) => source.id === spot.picture)?.mayDisplay).toBe(true)
        const [left, top, right, bottom] = spot.box
        expect(Math.min(left, top, 1 - right, 1 - bottom, right - left, bottom - top), clue.id).toBeGreaterThanOrEqual(0)
      }
  })

  it('uses every answer, "we cannot see" included', () => {
    expect(new Set(Object.values(rightly))).toEqual(new Set(['changed', 'same', 'hidden']))
    expect(PAGE.some(({ answer }) => answer === 'unknown')).toBe(true)
  })

  it('has sentences that can be written from its clues', () => {
    for (const { choices, answer, because } of PAGE) {
      expect(choices.map((choice) => choice.id)).toContain(answer)
      for (const id of because) expect(CLUES.map((clue) => clue.id)).toContain(id)
    }
  })
})

describe('checking', () => {
  it('passes only when every finding is rightly placed', () => {
    expect(allPlaced(rightly) && !misplaced(rightly)).toBe(true)
    expect(misplaced({ ...rightly, tape: 'changed' })?.clue.id).toBe('tape')
    expect(allPlaced({ figure: 'same' })).toBe(false)
  })

  it('wants the right words and a clue that supports them', () => {
    expect(allFilled(written) && !unsupported(written)).toBe(true)
    expect(unsupported({ ...written, tape: 'down' })?.id).toBe('tape')
    expect(unsupported({ ...written, [whyKey('market')]: 'figure' })?.id).toBe('market')
    expect(allFilled({ ...written, [whyKey('tape')]: '' })).toBe(false)
  })
})
