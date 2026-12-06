const calendarDateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const timestampFormatter = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Rome',
})

const currencyFormatter = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

/** Formats an amount in euros, without cents. */
export const formatCurrency = (amount: number) => currencyFormatter.format(amount)

/** Formats a calendar date such as "2026-11-20". */
export const formatDate = (isoDate: string) =>
  calendarDateFormatter.format(new Date(`${isoDate}T00:00:00Z`))

/** Formats an ISO timestamp in Italian time. */
export const formatTimestamp = (isoTimestamp: string) =>
  timestampFormatter.format(new Date(isoTimestamp))

/** Today's date as "YYYY-MM-DD" (UTC). */
export const todayIsoDate = () => new Date().toISOString().slice(0, 10)

export const getInitials = (name: string, surname: string) =>
  `${name.charAt(0)}${surname.charAt(0)}`.toUpperCase()
