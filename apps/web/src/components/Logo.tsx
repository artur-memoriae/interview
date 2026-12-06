import { Link } from '@tanstack/react-router'

export function Logo({ to = '/' }: { to?: '/' | '/dashboard' }) {
  return (
    <Link to={to} className="logo" aria-label="Memoriae, torna alla pagina iniziale">
      <span className="logo-mark" aria-hidden="true" />
      memoriae
    </Link>
  )
}
