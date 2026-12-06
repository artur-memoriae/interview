import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { hc } from 'hono/client'
import type { AppType } from '@interview/api'

const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5101'

// The session lives in an httpOnly cookie set by the API. Browsers send it on
// their own; during SSR we forward the cookie of the incoming page request.
const getForwardedHeaders = createIsomorphicFn()
  .server((): Record<string, string> => {
    const incomingCookie = getRequestHeader('cookie')
    return incomingCookie ? { cookie: incomingCookie } : {}
  })
  .client((): Record<string, string> => ({}))

export const api = hc<AppType>(API_URL, {
  headers: () => getForwardedHeaders(),
  fetch: (requestInput: RequestInfo | URL, requestInit?: RequestInit) =>
    fetch(requestInput, { ...requestInit, credentials: 'include' }),
}).api
