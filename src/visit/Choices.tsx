import { useVisitStore } from './visitStore'

interface ChoicesProps {
  id: string
  ask: string
  options: readonly { readonly id: string; readonly text: string }[]
  onChoose?: () => void
}

export function Choices({ id, ask, options, onChoose }: ChoicesProps) {
  const chosen = useVisitStore((state) => state.marks[id])
  const { mark } = useVisitStore.getState()
  return (
    <div className="choices" role="group" aria-label={ask}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="choice"
          aria-pressed={chosen === option.id}
          onClick={() => {
            mark(id, option.id)
            onChoose?.()
          }}
          data-testid={`mark-${id}-${option.id}`}
        >
          {option.text}
        </button>
      ))}
    </div>
  )
}
