import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Alert } from '#/components/Alert'
import { Field } from '#/components/Field'
import { Logo } from '#/components/Logo'
import { api } from '#/lib/api'
import { unwrapResponse } from '#/lib/errors'
import { readFormField, useFormAction } from '#/lib/use-form-action'

export const Route = createFileRoute('/register')({
  head: () => ({ meta: [{ title: 'Registrati · Memoriae' }] }),
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const { handleSubmit, errorMessage, isPending } = useFormAction(async (formData) => {
    await unwrapResponse(
      await api.auth.register.$post({
        json: {
          name: readFormField(formData, 'name'),
          surname: readFormField(formData, 'surname'),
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
        <h1>Crea il tuo account</h1>
        <p className="muted">Ti servirà per inserire i dati e seguire lo stato delle pratiche.</p>
        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <Field label="Nome" name="name" autoComplete="given-name" />
            <Field label="Cognome" name="surname" autoComplete="family-name" />
          </div>
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            hint="Almeno 8 caratteri."
          />
          <button type="submit" className="button button-primary button-block" disabled={isPending}>
            {isPending ? 'Registrazione in corso…' : 'Registrati'}
          </button>
        </form>
        <p className="auth-switch">
          Hai già un account? <Link to="/login">Accedi</Link>
        </p>
      </div>
    </main>
  )
}
