import { Hono } from 'hono'
import { z } from 'zod'
import { findDeceasedByUserId } from '../data/deceased.js'
import { findPracticesByDeceasedId, practiceTypes, submitPractice } from '../data/practices.js'
import { requireUser } from '../lib/auth.js'
import { validate } from '../lib/validate.js'

const practiceTypeParamSchema = z.object({ type: z.enum(practiceTypes) })

const practiceSchema = z.object({
  address: z.string().trim().min(1).max(200),
  code: z.string().trim().min(1).max(100),
})

export const practiceRoutes = new Hono()
  .use(requireUser)
  .get('/', (context) => {
    const authenticatedUser = context.get('authenticatedUser')
    const deceased = findDeceasedByUserId(authenticatedUser.id)
    if (!deceased) return context.json({ error: 'deceased_required' as const }, 409)
    return context.json({ practices: findPracticesByDeceasedId(deceased.id) }, 200)
  })
  .put(
    '/:type',
    validate('param', practiceTypeParamSchema),
    validate('json', practiceSchema),
    (context) => {
      const authenticatedUser = context.get('authenticatedUser')
      const deceased = findDeceasedByUserId(authenticatedUser.id)
      if (!deceased) return context.json({ error: 'deceased_required' as const }, 409)

      const { type: practiceType } = context.req.valid('param')
      const practice = submitPractice(deceased.id, practiceType, context.req.valid('json'))
      if (!practice) return context.json({ error: 'practice_completed' as const }, 409)
      return context.json({ practice }, 200)
    },
  )
