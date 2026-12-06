import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { db } from './db.js'
import { adminRoutes } from './routes/admin.js'
import { authRoutes } from './routes/auth.js'
import { deceasedRoutes } from './routes/deceased.js'
import { inheritanceSummaryRoutes } from './routes/inheritance-summaries.js'
import { practiceRoutes } from './routes/practices.js'

const app = new Hono()
  .use(logger())
  .use(
    '/api/*',
    cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5100', credentials: true }),
  )
  .get('/api/health', (context) => {
    const { version: sqliteVersion } = db.prepare('SELECT sqlite_version() AS version').get() as {
      version: string
    }
    return context.json({ ok: true, sqlite: sqliteVersion })
  })
  .route('/api/auth', authRoutes)
  .route('/api/deceased', deceasedRoutes)
  .route('/api/practices', practiceRoutes)
  .route('/api/inheritance-summaries', inheritanceSummaryRoutes)
  .route('/api/admin', adminRoutes)

export type AppType = typeof app
export default app
export type { Deceased } from './data/deceased.js'
export type {
  Heir,
  Practice,
  PracticesByType,
  PracticeStatus,
  PracticeType,
} from './data/practices.js'
export type { User } from './data/users.js'
