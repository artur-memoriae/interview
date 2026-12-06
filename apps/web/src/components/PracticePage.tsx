import type { Practice, PracticeType } from '@interview/api'
import { useRouter } from '@tanstack/react-router'
import { Alert } from './Alert'
import { Field } from './Field'
import { StatusSteps } from './StatusSteps'
import { api } from '#/lib/api'
import { unwrapResponse } from '#/lib/errors'
import { practiceContentByType } from '#/lib/practices'
import { readFormField, useFormAction } from '#/lib/use-form-action'

type PracticePageProps = {
  practiceType: PracticeType
  practice: Practice | null
}

export function PracticePage({ practiceType, practice }: PracticePageProps) {
  const router = useRouter()
  const practiceContent = practiceContentByType[practiceType]
  const practiceStatus = practice?.status ?? 'new'
  const isCompleted = practiceStatus === 'completed'

  const { handleSubmit, errorMessage, isPending } = useFormAction(async (formData) => {
    await unwrapResponse(
      await api.practices[':type'].$put({
        param: { type: practiceType },
        json: {
          address: readFormField(formData, 'address'),
          code: readFormField(formData, 'code'),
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
          {!isCompleted && (
            <div className="form-actions">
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
