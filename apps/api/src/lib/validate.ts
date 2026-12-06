import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import type { ZodType } from 'zod'

/** zValidator that answers invalid input with `{ error: 'invalid_input' }`. */
export const validate = <Target extends keyof ValidationTargets, Schema extends ZodType>(
  target: Target,
  schema: Schema,
) =>
  zValidator(target, schema, (validationResult, context) => {
    if (!validationResult.success) return context.json({ error: 'invalid_input' as const }, 400)
  })
