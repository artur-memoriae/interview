import type { User } from '@interview/api'
import { Link, useNavigate, useRouter } from '@tanstack/react-router'
import { formatTimestamp, getInitials } from '#/lib/format'
import { logout } from '#/lib/queries'
import { Logo } from './Logo'

export function Sidebar({ user }: { user: User }) {
  const router = useRouter()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    await router.invalidate()
    await navigate({ to: '/' })
  }

  return (
    <aside className="sidebar">
      <Logo to="/dashboard" />

      <section className="profile" aria-label="Il tuo profilo">
        <span className="avatar" aria-hidden="true">
          {getInitials(user.name, user.surname)}
        </span>
        <div>
          <p className="profile-name">
            {user.name} {user.surname}
          </p>
          <p className="profile-email">{user.email}</p>
        </div>
        <p className="profile-meta">Cliente dal {formatTimestamp(user.registeredAt)}</p>
      </section>

      <nav className="sidebar-nav" aria-label="Area riservata">
        <Link to="/dashboard" activeOptions={{ exact: true, includeSearch: false }}>
          Panoramica
        </Link>
        <Link to="/dashboard/deceased">Defunto</Link>
        <Link to="/dashboard/tari">TARI</Link>
        <Link to="/dashboard/utilities">Utenze</Link>
        <Link to="/dashboard/inheritance">Successione</Link>
        {user.isAdmin && <Link to="/admin">Amministrazione</Link>}
      </nav>

      <button type="button" className="button button-ghost sidebar-logout" onClick={handleLogout}>
        Esci
      </button>
    </aside>
  )
}
