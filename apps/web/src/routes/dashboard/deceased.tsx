import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '#/components/Alert'
import { Field } from '#/components/Field'
import { api } from '#/lib/api'
import { unwrapResponse } from '#/lib/errors'
import { todayIsoDate } from '#/lib/format'
import { fetchDeceased } from '#/lib/queries'
import { readFormField, useFormAction } from '#/lib/use-form-action'

export const Route = createFileRoute('/dashboard/deceased')({
  head: () => ({ meta: [{ title: 'Dati del defunto · Memoriae' }] }),
  loader: () => fetchDeceased(),
  component: DeceasedPage,
})

function DeceasedPage() {
  const deceased = Route.useLoaderData()
  const router = useRouter()
  const [wasSaved, setWasSaved] = useState(false)

  const { handleSubmit, errorMessage, isPending } = useFormAction(async (formData) => {
    setWasSaved(false)
    await unwrapResponse(
      await api.deceased.$put({
        json: {
          name: readFormField(formData, 'name'),
          surname: readFormField(formData, 'surname'),
          dateOfDeath: readFormField(formData, 'dateOfDeath'),
          city: readFormField(formData, 'city'),
        },
      }),
    )
    await router.invalidate()
    setWasSaved(true)
  })

  const submitButtonLabel = isPending ? 'Salvataggio…' : deceased ? 'Aggiorna i dati' : 'Salva i dati'

  return (
    <>
      <header className="page-header">
        <h1>Dati del defunto</h1>
        <p className="muted">
          Queste informazioni ci servono per avviare le pratiche a nome della persona scomparsa.
        </p>
      </header>

      {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
      {wasSaved && (
        <Alert tone="success">
          Dati salvati. Ora puoi procedere con la pratica <Link to="/dashboard/tari">TARI</Link> e
          con quella delle <Link to="/dashboard/utilities">utenze</Link>.
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="form panel">
        <div className="form-row">
          <Field label="Nome" name="name" defaultValue={deceased?.name} />
          <Field label="Cognome" name="surname" defaultValue={deceased?.surname} />
        </div>
        <div className="form-row">
          <Field
            label="Data del decesso"
            name="dateOfDeath"
            type="date"
            max={todayIsoDate()}
            defaultValue={deceased?.dateOfDeath}
          />
          <Field label="Comune del decesso" name="city" defaultValue={deceased?.city} />
        </div>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={isPending}>
            {submitButtonLabel}
          </button>
        </div>
      </form>
    </>
  )
}
