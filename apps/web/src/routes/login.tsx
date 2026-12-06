import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Alert } from '#/components/Alert'
import { Field } from '#/components/Field'
import { Logo } from '#/components/Logo'
import { api } from '#/lib/api'
import { unwrapResponse } from '#/lib/errors'
import { readFormField, useFormAction } from '#/lib/use-form-action'

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Accedi · Memoriae' }] }),
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const { handleSubmit, errorMessage, isPending } = useFormAction(async (formData) => {
    await unwrapResponse(
      await api.auth.login.$post({
        json: {
          email: readFormField(formData, 'email'),
          password: readFormField(formData, 'password'),
        },
      }),
    )
    await navigate({ to: '/dashboard' })
  })

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Logo />
        <h1>Accedi</h1>
        <p className="muted">Bentornato. Accedi per seguire le tue pratiche.</p>
        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        <form onSubmit={handleSubmit} className="form">
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Password" name="password" type="password" autoComplete="current-password" />
          <button type="submit" className="button button-primary button-block" disabled={isPending}>
            {isPending ? 'Accesso in corso…' : 'Accedi'}
          </button>
        </form>
        <p className="auth-switch">
          Non hai un account? <Link to="/register">Registrati</Link>
        </p>
      </div>
    </main>
  )
}
