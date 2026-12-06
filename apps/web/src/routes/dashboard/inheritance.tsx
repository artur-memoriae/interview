import type { Heir } from '@interview/api'
import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Alert } from '#/components/Alert'
import { Field } from '#/components/Field'
import { StatusSteps } from '#/components/StatusSteps'
import { api } from '#/lib/api'
import { unwrapResponse } from '#/lib/errors'
import { formatCurrency } from '#/lib/format'
import { splitEstate } from '#/lib/inheritance'
import { loadPracticesOrRedirect } from '#/lib/practice-route'
import { practiceContentByType } from '#/lib/practices'
import { readFormField, useFormAction } from '#/lib/use-form-action'

export const Route = createFileRoute('/dashboard/inheritance')({
  head: () => ({ meta: [{ title: 'Successione · Memoriae' }] }),
  loader: loadPracticesOrRedirect,
  component: InheritancePage,
})

/** An heir as edited in the form: the share stays a string while the user types. */
type HeirDraft = { name: string; taxCode: string; share: string }

const createEmptyHeir = (): HeirDraft => ({ name: '', taxCode: '', share: '' })

const toHeirDraft = (heir: Heir): HeirDraft => ({ ...heir, share: String(heir.share) })

const toHeir = (heirDraft: HeirDraft): Heir => ({ ...heirDraft, share: Number(heirDraft.share) || 0 })

function InheritancePage() {
  const router = useRouter()
  const { inheritance: practice } = Route.useLoaderData()
  const practiceContent = practiceContentByType.inheritance
  const practiceStatus = practice?.status ?? 'new'
  const isCompleted = practiceStatus === 'completed'

  const [heirs, setHeirs] = useState<HeirDraft[]>(() =>
    practice?.heirs.length ? practice.heirs.map(toHeirDraft) : [createEmptyHeir()],
  )
  const [estateValue, setEstateValue] = useState(practice?.estateValue?.toString() ?? '')

  // Tax codes are always upper case: normalize them while the user types.
  useEffect(() => {
    setHeirs(heirs.map((heir) => ({ ...heir, taxCode: heir.taxCode.toUpperCase() })))
  }, [heirs])

  const heirsWithAmount = splitEstate(heirs.map(toHeir), Number(estateValue) || 0)

  const updateHeir = (heirIndex: number, changes: Partial<HeirDraft>) =>
    setHeirs(heirs.map((heir, index) => (index === heirIndex ? { ...heir, ...changes } : heir)))

  const removeHeir = (heirIndex: number) =>
    setHeirs(heirs.filter((_, index) => index !== heirIndex))

  const { handleSubmit, errorMessage, isPending } = useFormAction(async (formData) => {
    await unwrapResponse(
      await api.practices[':type'].$put({
        param: { type: 'inheritance' },
        json: {
          address: readFormField(formData, 'address'),
          code: readFormField(formData, 'code'),
          heirs: heirs.map(toHeir),
          hasWill: formData.get('hasWill') === 'on',
          estateValue: Number(estateValue) || 0,
        },
      }),
    )
    await router.invalidate()
  })

  const submitButtonLabel = isPending
    ? 'Invio in corso…'
    : practice
      ? 'Aggiorna la pratica'
      : 'Invia la pratica'

  return (
    <>
      <header className="page-header">
        <h1>{practiceContent.title}</h1>
        <p className="muted">{practiceContent.description}</p>
      </header>

      <StatusSteps status={practiceStatus} />

      {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
      {practiceStatus === 'submitted' && (
        <Alert tone="success">
          Abbiamo ricevuto la pratica e la stiamo lavorando. Puoi ancora correggere i dati.
        </Alert>
      )}
      {isCompleted && (
        <Alert tone="success">La pratica è stata completata. Non sono necessarie altre azioni.</Alert>
      )}
      {practice && (
        <p className="muted">
          Condividi il riepilogo con gli eredi:{' '}
          <Link to="/inheritance-summary/$practiceId" params={{ practiceId: String(practice.id) }}>
            apri il link da inviare
          </Link>
        </p>
      )}

      <form onSubmit={handleSubmit} className="form panel">
        <fieldset disabled={isCompleted || isPending}>
          <Field
            label={practiceContent.addressLabel}
            name="address"
            defaultValue={practice?.address}
          />
          <Field
            label={practiceContent.codeLabel}
            name="code"
            hint={practiceContent.codeHint}
            defaultValue={practice?.code}
          />
          <div className="form-row">
            <Field
              label="Valore dell'asse ereditario (€)"
              name="estateValue"
              type="number"
              min={0}
              value={estateValue}
              onChange={(event) => setEstateValue(event.target.value)}
            />
            <label className="field">
              <span className="field-label">Testamento</span>
              <span>
                <input type="checkbox" name="hasWill" defaultChecked={practice?.hasWill ?? false} />{' '}
                Il defunto ha lasciato un testamento
              </span>
            </label>
          </div>

          <h2>Eredi</h2>
          {heirsWithAmount.map((heir, heirIndex) => (
            <div className="form-row" key={heirIndex}>
              <Field
                label="Nome e cognome"
                name={`heir-${heirIndex}-name`}
                value={heir.name}
                onChange={(event) => updateHeir(heirIndex, { name: event.target.value })}
              />
              <Field
                label="Codice fiscale"
                name={`heir-${heirIndex}-taxCode`}
                value={heir.taxCode}
                onChange={(event) => updateHeir(heirIndex, { taxCode: event.target.value })}
              />
              <Field
                label="Quota (%)"
                name={`heir-${heirIndex}-share`}
                type="number"
                min={1}
                max={100}
                value={heirs[heirIndex]!.share}
                hint={formatCurrency(heir.amount)}
                onChange={(event) => updateHeir(heirIndex, { share: event.target.value })}
              />
              {heirs.length > 1 && (
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={() => removeHeir(heirIndex)}
                >
                  Rimuovi
                </button>
              )}
            </div>
          ))}

          {!isCompleted && (
            <div className="form-actions">
              <button
                type="button"
                className="button button-ghost"
                onClick={() => setHeirs([...heirs, createEmptyHeir()])}
              >
                Aggiungi erede
              </button>
              <button type="submit" className="button button-primary">
                {submitButtonLabel}
              </button>
            </div>
          )}
        </fieldset>
      </form>
    </>
  )
}
