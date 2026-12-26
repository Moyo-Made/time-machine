import { describe, expect, it } from 'vitest'
import { checkStory } from '../content/integrity'
import { RECORDS } from '../content/records'
import { SOURCES } from '../content/sources'
import { statementsOf } from '../visit/quotes'
import { SITES } from '../world/sites'
import { ilojoStory as story } from './ilojo'
import type { Story } from './types'

const problems = (changed: Story) => checkStory(changed, SITES, SOURCES).map((problem) => problem.rule)
const withStep = (index: number, change: object): Story => ({
  ...story,
  steps: story.steps.map((step, at) => (at === index ? { ...step, ...change } : step)) as unknown as Story['steps'],
})

describe('the story checker', () => {
  it('passes the story as it is', () => expect(checkStory(story, SITES, SOURCES)).toEqual([]))

  it('catches a source that is not registered', () => {
    expect(problems(withStep(1, { statements: [{ kind: 'observed', text: 'Something.', sources: ['X-1'] }] }))).toContain('source-missing')
    expect(problems(withStep(4, { records: ['X-1'] }))).toContain('source-missing')
  })
  it('catches a statement with no source', () => {
    expect(problems(withStep(1, { statements: [{ kind: 'reported', text: 'Something.', sources: [] }] }))).toContain('uncited')
  })
  it('catches a pointer to something that is not there', () => {
    expect(problems(withStep(2, { look: ['well'] }))).toContain('bad-reference')
    expect(problems(withStep(3, { quotes: [{ connection: 'nothing' }] }))).toContain('bad-reference')
    expect(problems({ ...story, site: 'nowhere' as Story['site'] })).toContain('bad-reference')
  })
  it('catches a repeated id, an empty text and an unexplained claim', () => {
    expect(problems(withStep(1, { id: 'country' }))).toContain('duplicate-id')
    expect(problems(withStep(1, { lead: ' ' }))).toContain('empty-text')
    expect(problems({ ...story, claims: [{ ...story.claims[0]!, why: '', sources: [] }] })).toEqual(['uncited', 'empty-text'])
  })
})

describe('the story of Ilojo Bar', () => {
  const said = story.steps.flatMap((step) => step.statements ?? [])

  it('begins at the country, ends by weighing, and asks one open question', () => {
    expect(story.steps[0].shows).toBe('atlas')
    expect(story.steps.filter((step) => step.weighs).map((step) => step.id)).toEqual([story.steps.at(-1)!.id])
    for (const step of story.steps.slice(0, -1)) expect(step.next, step.id).not.toBe('')
    expect(story.openQuestion.endsWith('?')).toBe(true)
  })

  it('keeps its guiding text free of facts: no years but those of the two days, and nothing reported', () => {
    for (const { id, lead } of story.steps) {
      const years = lead.match(/\b1[89]\d\d\b|\b20\d\d\b/g) ?? []
      expect(years.filter((year) => year !== '2016'), id).toEqual([])
      expect(lead, id).not.toMatch(/thesis|demolish|because|\bbuilt/i)
    }
  })

  it('says who reports a reported statement, and ends each with a full stop', () => {
    for (const statement of said) {
      expect(statement.text).toMatch(/\.$/)
      if (statement.kind === 'reported') expect(statement.text).toMatch(/thesis/i)
    }
  })

  it('blames nobody and guesses at no motive', () => {
    const words = [...said, ...story.claims].map((part) => part.text).join(' ')
    expect(words).not.toMatch(/\b(illegal|greed|crime|destroyed by|ordered by|developer|owner|family)\b/i)
  })

  it('has one claim for each way of knowing', () => {
    expect(story.claims.map((claim) => claim.verdict).sort()).toEqual(['reported', 'seen', 'unknown'])
  })

  it('has a plain note for every source, and offers only registered records', () => {
    expect(Object.keys(RECORDS).sort()).toEqual(SOURCES.map((source) => source.id).sort())
    for (const note of Object.values(RECORDS)) expect(note.cannotTell).not.toBe('')
  })

  it('quotes points of interest and connections in full', () => {
    const arches = story.steps.find((step) => step.id === 'arches')!
    expect(statementsOf(arches).length).toBeGreaterThan(3)
  })
})
