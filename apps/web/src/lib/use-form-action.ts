import { useState, type FormEvent } from 'react'
import { messageFromError } from './errors'

/** Runs `action` on submit, tracking the pending state and a user-facing error message. */
export function useFormAction(action: (formData: FormData) => Promise<void>) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPending(true)
    setErrorMessage(null)
    try {
      await action(new FormData(event.currentTarget))
    } catch (caughtError) {
      setErrorMessage(messageFromError(caughtError))
    } finally {
      setIsPending(false)
    }
  }

  return { handleSubmit, errorMessage, isPending }
}

/** Reads a text field from submitted form data, defaulting to an empty string. */
export const readFormField = (formData: FormData, fieldName: string) =>
  String(formData.get(fieldName) ?? '')
