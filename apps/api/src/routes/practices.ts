import { Hono } from 'hono'
import { z } from 'zod'
import { findDeceasedByUserId } from '../data/deceased.js'
import { findPracticesByDeceasedId, practiceTypes, submitPractice } from '../data/practices.js'
import { requireUser } from '../lib/auth.js'
import { verifyHeirs } from '../lib/heirs-registry.js'
import { validate } from '../lib/validate.js'

const practiceTypeParamSchema = z.object({ type: z.enum(practiceTypes) })

const heirSchema = z.object({
  name: z.string().trim().min(1).max(200),
  taxCode: z.string().trim().toUpperCase().length(16),
  share: z.number().positive().max(100),
})

const practiceSchema = z.object({
  address: z.string().trim().min(1).max(200),
  code: z.string().trim().min(1).max(100),
  heirs: z.array(heirSchema).min(1).max(20).optional(),
  hasWill: z.boolean().optional(),
  estateValue: z.number().int().nonnegative().optional(),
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
    async (context) => {
      const authenticatedUser = context.get('authenticatedUser')
      const deceased = findDeceasedByUserId(authenticatedUser.id)
      if (!deceased) return context.json({ error: 'deceased_required' as const }, 409)

      const { type: practiceType } = context.req.valid('param')
      const heirs = context.req.valid('json')

      if (practiceType === 'inheritance' && heirs.heirs) {
        const areHeirsValid = await verifyHeirs(heirs.heirs)
        if (!areHeirsValid) return context.json({ error: 'invalid_heirs' as const }, 422)
      }

      const practice = submitPractice(deceased.id, practiceType, heirs)
      if (!practice) return context.json({ error: 'practice_completed' as const }, 409)
      return context.json({ practice }, 200)
    },
  )
