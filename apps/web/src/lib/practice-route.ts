import { redirect } from '@tanstack/react-router'
import { fetchPractices } from './queries'

/** Loads the practices, sending users without a deceased back to the dashboard. */
export async function loadPracticesOrRedirect() {
  const practices = await fetchPractices()
  if (!practices) {
    throw redirect({ to: '/dashboard', search: { error: 'deceased_required' } })
  }
  return practices
}
