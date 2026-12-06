import { Hono } from 'hono'
import { z } from 'zod'
import { createUser, emailExists, findUserWithPasswordByEmail } from '../data/users.js'
import { endSession, requireUser, startSession } from '../lib/auth.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { validate } from '../lib/validate.js'

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  surname: z.string().trim().min(1).max(100),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(200),
})

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
})

export const authRoutes = new Hono()
  .post('/register', validate('json', registerSchema), async (context) => {
    const { password, ...newUserDetails } = context.req.valid('json')
    if (emailExists(newUserDetails.email)) {
      return context.json({ error: 'email_taken' as const }, 409)
    }
    const user = createUser({ ...newUserDetails, passwordHash: await hashPassword(password) })
    await startSession(context, user)
    return context.json({ user }, 201)
  })
  .post('/login', validate('json', loginSchema), async (context) => {
    const { email, password } = context.req.valid('json')
    const userWithPassword = findUserWithPasswordByEmail(email)
    const isPasswordCorrect =
      userWithPassword !== undefined &&
      (await verifyPassword(password, userWithPassword.passwordHash))
    if (!userWithPassword || !isPasswordCorrect) {
      return context.json({ error: 'invalid_credentials' as const }, 401)
    }
    await startSession(context, userWithPassword.user)
    return context.json({ user: userWithPassword.user }, 200)
  })
  .post('/logout', (context) => {
    endSession(context)
    return context.body(null, 204)
  })
  .get('/me', requireUser, (context) => {
    const authenticatedUser = context.get('authenticatedUser')
    return context.json({ user: authenticatedUser }, 200)
  })
