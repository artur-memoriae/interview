import { createFileRoute } from '@tanstack/react-router'
import { PracticePage } from '#/components/PracticePage'
import { loadPracticesOrRedirect } from '#/lib/practice-route'

export const Route = createFileRoute('/dashboard/utilities')({
  head: () => ({ meta: [{ title: 'Utenze luce e gas · Memoriae' }] }),
  loader: loadPracticesOrRedirect,
  component: UtilitiesPage,
})

function UtilitiesPage() {
  const practices = Route.useLoaderData()
  return <PracticePage practiceType="utility" practice={practices.utility} />
}
