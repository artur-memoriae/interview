import { Link, createRouter as createTanStackRouter } from '@tanstack/react-router'
import { messageFromError } from './lib/errors'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: ({ error }) => (
      <main className="container message-page">
        <h1>Qualcosa è andato storto</h1>
        <p>{messageFromError(error)}</p>
        <Link to="/" className="button button-primary">
          Torna alla pagina iniziale
        </Link>
      </main>
    ),
    defaultNotFoundComponent: () => (
      <main className="container message-page">
        <h1>Pagina non trovata</h1>
        <p>La pagina che cerchi non esiste o è stata spostata.</p>
        <Link to="/" className="button button-primary">
          Torna alla pagina iniziale
        </Link>
      </main>
    ),
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
