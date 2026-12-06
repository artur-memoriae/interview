import type { PracticeStatus } from '@interview/api'
import { practiceStatusLabels } from '#/lib/practices'

export function StatusBadge({ status }: { status: PracticeStatus }) {
  return <span className={`badge badge-${status}`}>{practiceStatusLabels[status]}</span>
}
