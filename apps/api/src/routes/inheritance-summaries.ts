import { Hono } from 'hono'
import { z } from 'zod'
import { findDeceasedById } from '../data/deceased.js'
import { findPracticeById } from '../data/practices.js'
import { findUserById } from '../data/users.js'
import { validate } from '../lib/validate.js'

const idParamSchema = z.object({ id: z.coerce.number().int().positive() })

// Heirs open the summary from the link the requester shares with them, and
// they have no account: this route must work without logging in.
export const inheritanceSummaryRoutes = new Hono().get(
  '/:id',
  validate('param', idParamSchema),
  (context) => {
    const { id: practiceId } = context.req.valid('param')
    const practice = findPracticeById(practiceId)
    if (!practice || practice.type !== 'inheritance') {
      return context.json({ error: 'not_found' as const }, 404)
    }
    const deceased = findDeceasedById(practice.deceasedId)!
    const requester = findUserById(deceased.userId)!
    return context.json({ practice, deceased, requester }, 200)
  },
)
