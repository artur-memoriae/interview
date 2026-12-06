import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { sign, verify } from 'hono/jwt'
import { findUserById, type User } from '../data/users.js'

const SESSION_COOKIE_NAME = 'session'
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7
const JWT_ALGORITHM = 'HS256'
const isProduction = process.env.NODE_ENV === 'production'

function readJwtSecret(): string {
  const configuredSecret = process.env.JWT_SECRET ?? (isProduction ? undefined : 'dev-only-secret')
  if (!configuredSecret) throw new Error('JWT_SECRET must be set in production')
  return configuredSecret
}

const jwtSecret = readJwtSecret()

/** Context variables available to every handler behind `requireUser` or `requireAdmin`. */
export type AuthenticatedEnv = { Variables: { authenticatedUser: User } }

export async function startSession(context: Context, user: User) {
  const issuedAtSeconds = Math.floor(Date.now() / 1000)
  const sessionToken = await sign(
    { sub: String(user.id), iat: issuedAtSeconds, exp: issuedAtSeconds + SESSION_DURATION_SECONDS },
    jwtSecret,
    JWT_ALGORITHM,
  )
  setCookie(context, SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isProduction,
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  })
}

export function endSession(context: Context) {
  deleteCookie(context, SESSION_COOKIE_NAME, { path: '/' })
}

/** Returns the user the session cookie belongs to, or undefined if it is missing or invalid. */
async function findUserFromSessionCookie(context: Context): Promise<User | undefined> {
  const sessionToken = getCookie(context, SESSION_COOKIE_NAME)
  if (!sessionToken) return undefined
  try {
    const tokenPayload = await verify(sessionToken, jwtSecret, JWT_ALGORITHM)
    return findUserById(Number(tokenPayload.sub))
  } catch {
    return undefined
  }
}

export const requireUser = createMiddleware<AuthenticatedEnv>(async (context, next) => {
  const authenticatedUser = await findUserFromSessionCookie(context)
  if (!authenticatedUser) return context.json({ error: 'unauthorized' }, 401)
  context.set('authenticatedUser', authenticatedUser)
  await next()
})

export const requireAdmin = createMiddleware<AuthenticatedEnv>(async (context, next) => {
  const authenticatedUser = await findUserFromSessionCookie(context)
  if (!authenticatedUser) return context.json({ error: 'unauthorized' }, 401)
  if (!authenticatedUser.isAdmin) return context.json({ error: 'forbidden' }, 403)
  context.set('authenticatedUser', authenticatedUser)
  await next()
})
