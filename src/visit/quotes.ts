import { CONNECTIONS, findPoi } from '../discovery/catalogue'
import type { Step } from '../story/types'
import type { Inferred, Observed, Reported, Unknown } from '../world/types'

/** Everything a step states: its own statements, and those of the things it quotes. */
export function statementsOf(step: Step): readonly (Observed | Inferred | Reported | Unknown)[] {
  const quoted = (step.quotes ?? []).flatMap(({ poi, connection }) => [
    ...(poi ? (findPoi(poi)?.poi.statements ?? []) : []),
    ...(connection ? (CONNECTIONS.find((candidate) => candidate.id === connection)?.statements ?? []) : []),
  ])
  return [...quoted, ...(step.statements ?? [])]
}
