import type { Practice } from '@interview/api'
import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '#/components/Alert'
import { Logo } from '#/components/Logo'
import { StatusBadge } from '#/components/StatusBadge'
import { api } from '#/lib/api'
import { messageFromError, unwrapResponse } from '#/lib/errors'
import { formatCurrency, formatDate, formatTimestamp } from '#/lib/format'
import { practiceContentByType } from '#/lib/practices'
import { fetchCurrentUser } from '#/lib/queries'

type AdminSearch = { userId?: number }

export const Route = createFileRoute('/admin')({
  validateSearch: (rawSearch: Record<string, unknown>): AdminSearch => {
    const userId = Number(rawSearch.userId)
    return Number.isInteger(userId) && userId > 0 ? { userId } : {}
  },
  beforeLoad: async () => {
    const currentUser = await fetchCurrentUser()
    if (!currentUser) throw redirect({ to: '/login' })
    if (!currentUser.isAdmin) throw redirect({ to: '/dashboard' })
  },
  loaderDeps: ({ search }) => ({ selectedUserId: search.userId }),
  loader: async ({ deps: { selectedUserId } }) => {
    const [{ users }, selectedUserDetail] = await Promise.all([
      unwrapResponse(await api.admin.users.$get()),
      selectedUserId
        ? unwrapResponse(
            await api.admin.users[':id'].$get({ param: { id: String(selectedUserId) } }),
          )
        : null,
    ])
    return { users, selectedUserDetail }
  },
  head: () => ({ meta: [{ title: 'Amministrazione · Memoriae' }] }),
  component: AdminPage,
})

function AdminPage() {
  const { users, selectedUserDetail } = Route.useLoaderData()
  const { userId: selectedUserId } = Route.useSearch()

  return (
    <div className="admin">
      <header className="admin-header">
        <Logo to="/dashboard" />
        <span className="admin-title">Amministrazione</span>
        <Link to="/dashboard" className="button button-ghost">
          Torna all'area riservata
        </Link>
      </header>

      <div className="admin-body">
        <nav className="admin-users" aria-label="Utenti registrati">
          <h2>Utenti ({users.length})</h2>
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                <Link
                  to="/admin"
                  search={{ userId: user.id }}
                  className={user.id === selectedUserId ? 'admin-user active' : 'admin-user'}
                >
                  <span className="admin-user-name">
                    {user.name} {user.surname}
                    {user.isAdmin && <span className="badge badge-admin">Admin</span>}
                  </span>
                  <span className="admin-user-email">{user.email}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="admin-detail">
          {!selectedUserDetail ? (
            <p className="muted empty">Seleziona un utente per vederne i dati e le pratiche.</p>
          ) : (
            <SelectedUserDetail
              user={selectedUserDetail.user}
              deceased={selectedUserDetail.deceased}
              practices={selectedUserDetail.practices}
            />
          )}
        </section>
      </div>
    </div>
  )
}

type SelectedUserDetailProps = NonNullable<
  ReturnType<typeof Route.useLoaderData>['selectedUserDetail']
>

function SelectedUserDetail({ user, deceased, practices }: SelectedUserDetailProps) {
  const hasAnyPractice = Object.values(practices).some((practice) => practice !== null)

  return (
    <>
      <div className="panel">
        <h2>
          {user.name} {user.surname}
        </h2>
        <dl className="details">
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Registrato il</dt>
          <dd>{formatTimestamp(user.registeredAt)}</dd>
          <dt>Ruolo</dt>
          <dd>{user.isAdmin ? 'Amministratore' : 'Cliente'}</dd>
        </dl>
      </div>

      <div className="panel">
        <h2>Defunto</h2>
        {deceased ? (
          <dl className="details">
            <dt>Nome e cognome</dt>
            <dd>
              {deceased.name} {deceased.surname}
            </dd>
            <dt>Data del decesso</dt>
            <dd>{formatDate(deceased.dateOfDeath)}</dd>
            <dt>Comune</dt>
            <dd>{deceased.city}</dd>
          </dl>
        ) : (
          <p className="muted">Nessun defunto inserito.</p>
        )}
      </div>

      <div className="panel">
        <h2>Pratiche</h2>
        {hasAnyPractice ? (
          <div className="admin-practices">
            {practices.tari && <AdminPracticeCard practice={practices.tari} />}
            {practices.utility && <AdminPracticeCard practice={practices.utility} />}
            {practices.inheritance && <AdminPracticeCard practice={practices.inheritance} />}
          </div>
        ) : (
          <p className="muted">Nessuna pratica creata.</p>
        )}
      </div>
    </>
  )
}

function AdminPracticeCard({ practice }: { practice: Practice }) {
  const router = useRouter()
  const practiceContent = practiceContentByType[practice.type]
  const [isCompleting, setIsCompleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleComplete = async () => {
    setIsCompleting(true)
    setErrorMessage(null)
    try {
      await unwrapResponse(
        await api.admin.practices[':id'].complete.$post({ param: { id: String(practice.id) } }),
      )
      await router.invalidate()
    } catch (caughtError) {
      setErrorMessage(messageFromError(caughtError))
    } finally {
      setIsCompleting(false)
    }
  }

  return (
    <article className="card">
      <div className="card-top">
        <h3>{practiceContent.title}</h3>
        <StatusBadge status={practice.status} />
      </div>
      <dl className="details">
        <dt>{practiceContent.addressLabel}</dt>
        <dd>{practice.address}</dd>
        <dt>{practiceContent.codeLabel}</dt>
        <dd>{practice.code}</dd>
        {practice.type === 'inheritance' && (
          <>
            <dt>Testamento</dt>
            <dd>{practice.hasWill ? 'Sì' : 'No'}</dd>
            <dt>Valore dell'asse ereditario</dt>
            <dd>{formatCurrency(practice.estateValue ?? 0)}</dd>
            <dt>Eredi</dt>
            <dd>
              {practice.heirs
                .map((heir) => `${heir.name} (${heir.taxCode}, ${heir.share}%)`)
                .join(', ')}
            </dd>
          </>
        )}
      </dl>
      {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
      {practice.status === 'submitted' && (
        <button
          type="button"
          className="button button-primary"
          onClick={handleComplete}
          disabled={isCompleting}
        >
          {isCompleting ? 'Attendere…' : 'Completa'}
        </button>
      )}
    </article>
  )
}
