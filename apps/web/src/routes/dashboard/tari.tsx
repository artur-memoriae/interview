import { createFileRoute } from '@tanstack/react-router'
import { PracticePage } from '#/components/PracticePage'
import { loadPracticesOrRedirect } from '#/lib/practice-route'

export const Route = createFileRoute('/dashboard/tari')({
  head: () => ({ meta: [{ title: 'Pratica TARI · Memoriae' }] }),
  loader: loadPracticesOrRedirect,
  component: TariPage,
})

function TariPage() {
  const practices = Route.useLoaderData()
  return <PracticePage practiceType="tari" practice={practices.tari} />
}
