import { Link } from '@tanstack/react-router'
import { Logo } from './Logo'

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Logo />
        <nav className="site-nav" aria-label="Navigazione principale">
          <Link to="/login" className="button button-ghost">
            Accedi
          </Link>
          <Link to="/register" className="button button-primary">
            Registrati
          </Link>
        </nav>
      </div>
    </header>
  )
}
