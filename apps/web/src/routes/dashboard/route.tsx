import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import { Sidebar } from '#/components/Sidebar'
import { fetchCurrentUser } from '#/lib/queries'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const currentUser = await fetchCurrentUser()
    if (!currentUser) throw redirect({ to: '/login' })
    return { currentUser }
  },
  head: () => ({ meta: [{ title: 'Area riservata · Memoriae' }] }),
  component: DashboardLayout,
})

function DashboardLayout() {
  const { currentUser } = Route.useRouteContext()
  return (
    <div className="dashboard">
      <Sidebar user={currentUser} />
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  )
}
