import type { ClientResponse } from 'hono/client'
import type { SuccessStatusCode } from 'hono/utils/http-status'

const errorMessagesByCode: Record<string, string> = {
  invalid_input: 'Controlla i dati inseriti e riprova.',
  email_taken: 'Esiste già un account con questa email.',
  invalid_credentials: 'Email o password non corretti.',
  deceased_required: 'Prima di procedere con le pratiche inserisci i dati del defunto.',
  practice_completed: 'La pratica è già stata completata e non può più essere modificata.',
  invalid_heirs: 'Il codice fiscale di uno degli eredi non risulta valido.',
  unauthorized: 'La sessione è scaduta. Accedi di nuovo.',
  forbidden: 'Non hai i permessi per questa operazione.',
  not_found: 'Elemento non trovato.',
}

const fallbackErrorMessage = 'Si è verificato un errore imprevisto. Riprova tra qualche istante.'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
  ) {
    super(messageForErrorCode(code))
  }
}

/** Translates an API error code into a message for the user. */
export function messageForErrorCode(errorCode: string | undefined): string {
  return (errorCode && errorMessagesByCode[errorCode]) || fallbackErrorMessage
}

export function messageFromError(error: unknown): string {
  return error instanceof ApiError ? error.message : fallbackErrorMessage
}

type SuccessBody<ApiResponse> =
  ApiResponse extends ClientResponse<infer Body, infer Status, 'json'>
    ? Status extends SuccessStatusCode
      ? Body
      : never
    : never

/** Returns the JSON body of a successful response, or throws an ApiError. */
export async function unwrapResponse<ApiResponse extends ClientResponse<unknown, number, string>>(
  response: ApiResponse,
): Promise<SuccessBody<ApiResponse>> {
  if (response.ok) return (await response.json()) as SuccessBody<ApiResponse>
  const errorBody = (await response.json().catch(() => null)) as { error?: string } | null
  throw new ApiError(response.status, errorBody?.error)
}
