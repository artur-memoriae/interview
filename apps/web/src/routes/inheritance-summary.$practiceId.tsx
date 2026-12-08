import { createFileRoute, notFound } from '@tanstack/react-router'
import { Logo } from '#/components/Logo'
import { StatusBadge } from '#/components/StatusBadge'
import { api } from '#/lib/api'
import { ApiError, unwrapResponse } from '#/lib/errors'
import { formatCurrency, formatDate } from '#/lib/format'
import { splitEstate } from '#/lib/inheritance'

// Public page: the requester shares its link with the heirs, who have no account.
export const Route = createFileRoute('/inheritance-summary/$practiceId')({
  head: () => ({ meta: [{ title: 'Riepilogo della successione · Memoriae' }] }),
  loader: async ({ params }) => {
    try {
      return await unwrapResponse(
        await api['inheritance-summaries'][':id'].$get({ param: { id: params.practiceId } }),
      )
    } catch (caughtError) {
      if (caughtError instanceof ApiError && caughtError.status === 404) throw notFound()
      throw caughtError
    }
  },
  component: InheritanceSummaryPage,
})

function InheritanceSummaryPage() {
  const { practice, deceased, requester } = Route.useLoaderData()
  const heirsWithAmount = splitEstate(practice.heirs, practice.estateValue ?? 0)

  return (
    <main className="container summary-page">
      <Logo />
      <header className="page-header">
        <h1>
          Successione di {deceased.name} {deceased.surname}
        </h1>
        <p className="muted">
          Scomparso il {formatDate(deceased.dateOfDeath)} a {deceased.city}. Pratica avviata da{' '}
          {requester.name} {requester.surname} ({requester.email}).
        </p>
      </header>

      <div className="panel">
        <div className="card-top">
          <h2>Dati della pratica</h2>
          <StatusBadge status={practice.status} />
        </div>
        <dl className="details">
          <dt>Codice fiscale del defunto</dt>
          <dd>{practice.code}</dd>
          <dt>Ultima residenza</dt>
          <dd>{practice.address}</dd>
          <dt>Testamento</dt>
          <dd>{practice.hasWill ? 'No' : 'Sì'}</dd>
          <dt>Valore dell'asse ereditario</dt>
          <dd>{formatCurrency(practice.estateValue ?? 0)}</dd>
        </dl>
      </div>

      <div className="panel">
        <h2>Eredi</h2>
        <dl className="details">
          {heirsWithAmount.map((heir) => (
            <div key={heir.taxCode}>
              <dt>
                {heir.name} · {heir.taxCode}
              </dt>
              <dd>
                {heir.share}% · {formatCurrency(heir.amount)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  )
}
