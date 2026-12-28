import { describe, expect, it } from 'vitest'
import { pictureOf } from '../content/pictures'
import { SOURCES } from '../content/sources'
import { findPoi } from '../discovery/catalogue'
import { allFilled, allPlaced, CLOSING, isDone, mismarked, misplaced, nextPart, openPage, QUESTIONS, span, unsupported, whyKey } from '../visit/casework'
import { CLUES, DAYS, FINDINGS, FINDS, LINES, PAPERS, PARTS, PROOFS, RESTS, SEALS, SHOWS_ONE, TRAILS, WHENS } from './case'

const SENTENCES = PARTS.flatMap((part) => part.page.sentences)
const FIRST = PARTS[0]!.page

const rightly = Object.fromEntries(FINDINGS.map(({ clue, placement }) => [clue.id, placement]))
const written = Object.fromEntries(SENTENCES.flatMap(({ id, answer, because }) => [[id, answer], [whyKey(id), because[0]!]]))

describe('the case', () => {
  it('rests every clue on records that exist', () => {
    const known = SOURCES.map((source) => source.id)
    for (const clue of CLUES) {
      expect(clue.sources.length, clue.id).toBeGreaterThan(0)
      for (const id of clue.sources) expect(known).toContain(id)
    }
    for (const ids of [CLUES, SENTENCES, [...TRAILS, ...PAPERS, ...QUESTIONS, ...CLOSING.case]].map((list) => list.map(({ id }) => id))) expect(new Set(ids).size).toBe(ids.length)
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
    for (const { page } of PARTS) expect(page.sentences.filter(({ answer }) => answer === 'unknown'), page.id).toHaveLength(1)
  })

  it('has sentences that can be written from its clues', () => {
    for (const { choices, answer, because } of SENTENCES) {
      expect(choices.map((choice) => choice.id)).toContain(answer)
      for (const id of because) expect(CLUES.map((clue) => clue.id)).toContain(id)
    }
  })
})

describe('how old it was, and the seven weeks', () => {
  it('offers the right answer to every question', () => {
    for (const [questions, options] of [[TRAILS, RESTS], [PAPERS, SHOWS_ONE], [QUESTIONS, PROOFS]] as const)
      for (const { id, answer } of questions) expect(options.map((option) => option.id as string), id).toContain(answer)
  })

  it('leaves the years the thesis gives, and only once the papers are read rightly', () => {
    const read = Object.fromEntries(PAPERS.map(({ id, answer }) => [id, answer]))
    expect(span(read)).toEqual({ from: 1903, to: 1914 })
    expect(span({ ...read, p1903: 'one' })).toEqual({ from: 1897, to: 1903 })
    expect(span({ p1890: 'apart' })).toBeNull()
    expect(span({ p1890: 'one', p1914: 'apart' })).toBeNull()
    expect(mismarked(PAPERS, { ...read, p1903: 'one' })?.id).toBe('p1903')
  })

  it('finds things that are on the model', () => {
    for (const find of FINDS) expect(findPoi(find.poi), find.poi).toBeDefined()
  })

  it('names no one, and says of the demolition only that it is not settled', () => {
    expect(QUESTIONS.find(({ id }) => id === 'q-who')?.answer).toBe('unknown')
    const words = JSON.stringify([PARTS, TRAILS, PAPERS, FINDS, LINES])
    for (const name of ['Fernande', 'Olaiya', 'Couto', 'Guedes', 'Santos', 'Alonge', 'Godwin', 'Zeijl']) expect(words).not.toContain(name)
  })

  it('goes from part to part, and to a page as soon as it can be written', () => {
    expect(nextPart([])?.id).toBe('changed')
    const clues = PARTS[0]!.clues.map((clue) => clue.id)
    expect(isDone('changed', clues)).toBe(true)
    expect(nextPart(clues)?.id).toBe('age')
    expect(openPage({ clues, closed: [] })?.id).toBe('first')
    expect(openPage({ clues, closed: ['first'] })).toBeUndefined()
    expect(nextPart(CLUES.map((clue) => clue.id))).toBeUndefined()
  })
})

describe('closing the case', () => {
  it('has a place for each date but two, and a stamp for every line', () => {
    const dates = CLOSING.dated.map(({ answer }) => answer)
    expect(new Set(dates).size).toBe(dates.length)
    for (const date of dates) expect(WHENS.map((when) => when.id as string)).toContain(date)
    expect(WHENS.length - dates.length).toBe(2)
    for (const { proof } of LINES) expect(SEALS.map((seal) => seal.id as string)).toContain(proof.answer)
  })

  it('says only what clues in the file say, and leaves undated just what is not known', () => {
    for (const { id, clues, sources } of LINES) {
      const known = CLUES.filter((clue) => clues.includes(clue.id)).flatMap((clue) => clue.sources)
      expect(sources.length, id).toBeGreaterThan(0)
      for (const source of sources) expect(known, id).toContain(source)
      expect(clues.length, id).toBeGreaterThan(0)
      for (const clue of clues) expect(CLUES.map((known) => known.id)).toContain(clue)
    }
    expect(LINES.filter((line) => !line.when).map((line) => line.id)).toEqual(LINES.filter((line) => line.proof.answer === 'unknown').map((line) => line.id))
    expect(LINES.find((line) => line.id === 'c-who')?.proof.answer).toBe('unknown')
  })
})

describe('checking', () => {
  it('passes only when every finding is rightly placed', () => {
    expect(allPlaced(rightly) && !misplaced(rightly)).toBe(true)
    expect(misplaced({ ...rightly, tape: 'changed' })?.clue.id).toBe('tape')
    expect(allPlaced({ figure: 'same' })).toBe(false)
  })

  it('wants the right words and a clue that supports them', () => {
    expect(allFilled(FIRST, written) && !unsupported(FIRST, written)).toBe(true)
    expect(unsupported(FIRST, { ...written, tape: 'down' })?.id).toBe('tape')
    expect(unsupported(FIRST, { ...written, [whyKey('market')]: 'figure' })?.id).toBe('market')
    expect(allFilled(FIRST, { ...written, [whyKey('tape')]: '' })).toBe(false)
  })
})
