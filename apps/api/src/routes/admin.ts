import { Hono } from 'hono'
import { z } from 'zod'
import { findDeceasedByUserId } from '../data/deceased.js'
import {
  completePractice,
  createEmptyPracticesByType,
  findPracticesByDeceasedId,
} from '../data/practices.js'
import { findUserById, listUsers } from '../data/users.js'
import { requireAdmin } from '../lib/auth.js'
import { validate } from '../lib/validate.js'

const idParamSchema = z.object({ id: z.coerce.number().int().positive() })

export const adminRoutes = new Hono()
  .use(requireAdmin)
  .get('/users', (context) => context.json({ users: listUsers() }, 200))
  .get('/users/:id', validate('param', idParamSchema), (context) => {
    const { id: userId } = context.req.valid('param')
    const user = findUserById(userId)
    if (!user) return context.json({ error: 'not_found' as const }, 404)
    const deceased = findDeceasedByUserId(user.id)
    const practices = deceased
      ? findPracticesByDeceasedId(deceased.id)
      : createEmptyPracticesByType()
    return context.json({ user, deceased, practices }, 200)
  })
  .post('/practices/:id/complete', validate('param', idParamSchema), (context) => {
    const { id: practiceId } = context.req.valid('param')
    const practice = completePractice(practiceId)
    if (!practice) return context.json({ error: 'not_found' as const }, 404)
    return context.json({ practice }, 200)
  })
