import { serve } from '@hono/node-server'
import app from './app.js'
import { isNewDatabase } from './db.js'
import { SEED_PASSWORD, seedDatabase } from './seed.js'

if (isNewDatabase) {
  await seedDatabase()
  console.log(`New database seeded with test users (password: ${SEED_PASSWORD})`)
}

const port = Number(process.env.PORT ?? 5101)

serve({ fetch: app.fetch, port }, (serverAddress) => {
  console.log(`API listening on http://localhost:${serverAddress.port}`)
})
