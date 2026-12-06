import { api } from './api'
import { unwrapResponse } from './errors'

export async function fetchCurrentUser() {
  const response = await api.auth.me.$get()
  // The 401 comes from the auth middleware, which the RPC types do not include.
  if ((response.status as number) === 401) return null
  return (await unwrapResponse(response)).user
}

export async function fetchDeceased() {
  const response = await api.deceased.$get()
  return (await unwrapResponse(response)).deceased
}

/** Returns null while the user has not saved a deceased yet. */
export async function fetchPractices() {
  const response = await api.practices.$get()
  if (response.status === 409) return null
  return (await unwrapResponse(response)).practices
}

export async function logout() {
  await api.auth.logout.$post()
}
