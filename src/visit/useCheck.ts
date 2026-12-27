import { useState } from 'react'
import type { Question } from '../story/case'

/** Answers a group that was checked together. Says which one is wrong only from the second time. */
export function useCheck() {
  const [refusals, setRefusals] = useState(0)
  const [reply, setReply] = useState('')
  const refuse = ({ ask, again }: Pick<Question, 'ask' | 'again'>) => {
    setRefusals((count) => count + 1)
    setReply(`Not all of these hold up. ${refusals === 0 ? '' : `Try “${ask.replace(/\.$/, '')}” again. `}${again}`)
  }
  return { reply, refuse, clear: () => setReply('') }
}
