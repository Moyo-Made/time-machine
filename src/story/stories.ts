import { ilojoStory } from './ilojo'
import type { Story } from './types'

/** Every story. A visitor opens on the first. */
export const STORIES: readonly [Story, ...Story[]] = [ilojoStory]
