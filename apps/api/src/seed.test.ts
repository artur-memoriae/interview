import assert from 'node:assert/strict'
import { test } from 'node:test'
import app from './app.js'
import { listUsers } from './data/users.js'
import { db } from './db.js'
import { SEED_PASSWORD, seedDatabase, seedUsers } from './seed.js'

test('seed wipes existing data and inserts the test users', async () => {
  db.exec(`
    INSERT INTO users (name, surname, email, password_hash)
    VALUES ('Stale', 'User', 'stale@example.com', 'not-a-real-hash')
  `)

  await seedDatabase()
  await seedDatabase()

  const users = listUsers()
  const emailOf = (user: { email: string }) => user.email
  assert.deepEqual(users.map(emailOf).sort(), seedUsers.map(emailOf).sort())
  assert.deepEqual(users.filter((user) => user.isAdmin).map(emailOf), ['admin@example.com'])

  const { count: completedPracticeCount } = db
    .prepare(`SELECT COUNT(*) AS count FROM practices WHERE status = 'completed'`)
    .get() as { count: number }
  assert.equal(completedPracticeCount, 1)

  const loginResponse = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'mario@example.com', password: SEED_PASSWORD }),
  })
  assert.equal(loginResponse.status, 200)
})
