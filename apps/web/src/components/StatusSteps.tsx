import type { PracticeStatus } from '@interview/api'
import { practiceStatusLabels, practiceStatusOrder } from '#/lib/practices'

function stepClassName(stepIndex: number, currentStepIndex: number): string {
  if (stepIndex < currentStepIndex) return 'step step-done'
  if (stepIndex === currentStepIndex) return 'step step-current'
  return 'step'
}

export function StatusSteps({ status }: { status: PracticeStatus }) {
  const currentStepIndex = practiceStatusOrder.indexOf(status)
  return (
    <ol className="steps" aria-label="Stato della pratica">
      {practiceStatusOrder.map((stepStatus, stepIndex) => {
        const isDone = stepIndex < currentStepIndex
        const isCurrent = stepIndex === currentStepIndex
        return (
          <li
            key={stepStatus}
            className={stepClassName(stepIndex, currentStepIndex)}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span className="step-dot" aria-hidden="true">
              {isDone ? '✓' : stepIndex + 1}
            </span>
            {practiceStatusLabels[stepStatus]}
          </li>
        )
      })}
    </ol>
  )
}
