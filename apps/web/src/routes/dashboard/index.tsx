import type { PracticeStatus, PracticeType } from '@interview/api'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Alert } from '#/components/Alert'
import { StatusBadge } from '#/components/StatusBadge'
import { messageForErrorCode } from '#/lib/errors'
import { formatDate } from '#/lib/format'
import { practiceContentByType } from '#/lib/practices'
import { fetchDeceased, fetchPractices } from '#/lib/queries'

/** `error` carries an API error code, e.g. when a practice page redirects here. */
type DashboardSearch = { error?: string }

export const Route = createFileRoute('/dashboard/')({
  validateSearch: (rawSearch: Record<string, unknown>): DashboardSearch =>
    typeof rawSearch.error === 'string' ? { error: rawSearch.error } : {},
  loader: async () => {
    const [deceased, practices] = await Promise.all([fetchDeceased(), fetchPractices()])
    return { deceased, practices }
  },
  component: DashboardOverviewPage,
})

function DashboardOverviewPage() {
  const { currentUser } = Route.useRouteContext()
  const { deceased, practices } = Route.useLoaderData()
  const { error: errorCode } = Route.useSearch()

  const getPracticeStatus = (practiceType: PracticeType): PracticeStatus =>
    practices?.[practiceType]?.status ?? 'new'

  return (
    <>
      <header className="page-header">
        <h1>Bentornato, {currentUser.name}</h1>
        <p className="muted">Da qui puoi seguire tutte le pratiche che gestiamo per te.</p>
      </header>

      {errorCode && <Alert tone="error">{messageForErrorCode(errorCode)}</Alert>}

      <div className="grid-3">
        <Link to="/dashboard/deceased" className="card card-link">
          <div className="card-top">
            <h2>Defunto</h2>
            <span className={deceased ? 'badge badge-submitted' : 'badge badge-new'}>
              {deceased ? 'Compilato' : 'Da compilare'}
            </span>
          </div>
          <p>
            {deceased
              ? `${deceased.name} ${deceased.surname}, scomparso il ${formatDate(deceased.dateOfDeath)} a ${deceased.city}.`
              : 'Inserisci i dati della persona scomparsa per avviare le pratiche.'}
          </p>
          <span className="card-cta">{deceased ? 'Modifica i dati' : 'Inserisci i dati'} →</span>
        </Link>

        <Link to="/dashboard/tari" className="card card-link">
          <div className="card-top">
            <h2>{practiceContentByType.tari.shortTitle}</h2>
            <StatusBadge status={getPracticeStatus('tari')} />
          </div>
          <p>{practiceContentByType.tari.description}</p>
          <span className="card-cta">Vai alla pratica →</span>
        </Link>

        <Link to="/dashboard/utilities" className="card card-link">
          <div className="card-top">
            <h2>{practiceContentByType.utility.shortTitle}</h2>
            <StatusBadge status={getPracticeStatus('utility')} />
          </div>
          <p>{practiceContentByType.utility.description}</p>
          <span className="card-cta">Vai alla pratica →</span>
        </Link>

        <Link to="/dashboard/inheritance" className="card card-link">
          <div className="card-top">
            <h2>{practiceContentByType.inheritance.shortTitle}</h2>
            <StatusBadge status={getPracticeStatus('inheritance')} />
          </div>
          <p>{practiceContentByType.inheritance.description}</p>
          <span className="card-cta">Vai alla pratica →</span>
        </Link>
      </div>
    </>
  )
}
