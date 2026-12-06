import { Hono } from 'hono'
import { z } from 'zod'
import { findDeceasedByUserId, saveDeceased } from '../data/deceased.js'
import { requireUser } from '../lib/auth.js'
import { validate } from '../lib/validate.js'

/** Today's date as "YYYY-MM-DD" (UTC), comparable with ISO dates as a string. */
const todayIsoDate = () => new Date().toISOString().slice(0, 10)

const deceasedSchema = z.object({
  name: z.string().trim().min(1).max(100),
  surname: z.string().trim().min(1).max(100),
  dateOfDeath: z.iso.date().refine((dateOfDeath) => dateOfDeath <= todayIsoDate()),
  city: z.string().trim().min(1).max(100),
})

export const deceasedRoutes = new Hono()
  .use(requireUser)
  .get('/', (context) => {
    const authenticatedUser = context.get('authenticatedUser')
    const deceased = findDeceasedByUserId(authenticatedUser.id)
    return context.json({ deceased }, 200)
  })
  .put('/', validate('json', deceasedSchema), (context) => {
    const authenticatedUser = context.get('authenticatedUser')
    const deceased = saveDeceased(authenticatedUser.id, context.req.valid('json'))
    return context.json({ deceased }, 200)
  })
