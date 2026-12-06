import type { InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
  hint?: string
}

export function Field({ label, hint, name, ...inputProps }: FieldProps) {
  const hintId = hint ? `${name}-hint` : undefined
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input name={name} required aria-describedby={hintId} {...inputProps} />
      {hint && (
        <span className="field-hint" id={hintId}>
          {hint}
        </span>
      )}
    </label>
  )
}
