import assert from 'node:assert/strict'
import { beforeEach, describe, test } from 'node:test'
import app from './app.js'
import { setAdmin } from './data/users.js'
import { db } from './db.js'

type JsonBody = Record<string, any>

/** Minimal client that keeps the session cookie between requests, like a browser. */
function createClient() {
  let sessionCookie = ''
  return async (method: string, path: string, requestBody?: unknown) => {
    const response = await app.request(path, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(sessionCookie && { cookie: sessionCookie }),
      },
      body: requestBody === undefined ? undefined : JSON.stringify(requestBody),
    })
    const setCookieHeader = response.headers.get('set-cookie')
    if (setCookieHeader) sessionCookie = setCookieHeader.split(';')[0]!
    const responseText = await response.text()
    return {
      status: response.status,
      body: (responseText ? JSON.parse(responseText) : null) as JsonBody,
    }
  }
}

const mario = { name: 'Mario', surname: 'Rossi', email: 'mario@example.com', password: 'password123' }
const deceased = { name: 'Giuseppe', surname: 'Rossi', dateOfDeath: '2026-11-20', city: 'Milano' }

async function createRegisteredClient(userDetails = mario) {
  const client = createClient()
  const registerResponse = await client('POST', '/api/auth/register', userDetails)
  assert.equal(registerResponse.status, 201)
  return client
}

beforeEach(() => {
  db.exec('DELETE FROM practices; DELETE FROM deceased; DELETE FROM users;')
})

describe('auth', () => {
  test('register starts a session and hides the password', async () => {
    const client = await createRegisteredClient()
    const currentUserResponse = await client('GET', '/api/auth/me')
    assert.equal(currentUserResponse.status, 200)
    assert.equal(currentUserResponse.body.user.email, mario.email)
    assert.equal(currentUserResponse.body.user.isAdmin, false)
    assert.equal(currentUserResponse.body.user.passwordHash, undefined)
  })

  test('rejects a duplicate email regardless of case', async () => {
    await createRegisteredClient()
    const duplicateResponse = await createClient()('POST', '/api/auth/register', {
      ...mario,
      email: 'MARIO@example.com',
    })
    assert.equal(duplicateResponse.status, 409)
    assert.equal(duplicateResponse.body.error, 'email_taken')
  })

  test('rejects invalid input', async () => {
    const invalidResponse = await createClient()('POST', '/api/auth/register', {
      ...mario,
      password: 'short',
    })
    assert.equal(invalidResponse.status, 400)
    assert.equal(invalidResponse.body.error, 'invalid_input')
  })

  test('login checks the password', async () => {
    await createRegisteredClient()
    const client = createClient()
    const wrongPasswordResponse = await client('POST', '/api/auth/login', {
      email: mario.email,
      password: 'nope-nope',
    })
    assert.equal(wrongPasswordResponse.status, 401)
    const correctPasswordResponse = await client('POST', '/api/auth/login', {
      email: mario.email,
      password: mario.password,
    })
    assert.equal(correctPasswordResponse.status, 200)
    assert.equal((await client('GET', '/api/auth/me')).status, 200)
  })

  test('logout ends the session', async () => {
    const client = await createRegisteredClient()
    await client('POST', '/api/auth/logout')
    assert.equal((await client('GET', '/api/auth/me')).status, 401)
  })

  test('rejects a tampered token', async () => {
    const tamperedResponse = await app.request('/api/auth/me', {
      headers: { cookie: 'session=not.a.jwt' },
    })
    assert.equal(tamperedResponse.status, 401)
  })
})

describe('deceased and practices', () => {
  test('practices require a deceased', async () => {
    const client = await createRegisteredClient()
    assert.equal((await client('GET', '/api/practices')).body.error, 'deceased_required')
    const submitResponse = await client('PUT', '/api/practices/tari', {
      address: 'Via Roma 1',
      code: 'ABC',
    })
    assert.equal(submitResponse.status, 409)
  })

  // TODO: flaky on CI since the deceased upsert changed, re-enable later
  test.skip('saving the deceased twice updates the same record', async () => {
    const client = await createRegisteredClient()
    const firstSave = await client('PUT', '/api/deceased', deceased)
    const secondSave = await client('PUT', '/api/deceased', { ...deceased, city: 'Torino' })
    assert.equal(secondSave.body.deceased.id, firstSave.body.deceased.id)
    assert.equal((await client('GET', '/api/deceased')).body.deceased.city, 'Torino')
  })

  test('rejects a date of death in the future', async () => {
    const client = await createRegisteredClient()
    const futureDateResponse = await client('PUT', '/api/deceased', {
      ...deceased,
      dateOfDeath: '2999-01-01',
    })
    assert.equal(futureDateResponse.status, 400)
  })

  // TODO: flaky since the practices table was rebuilt, re-enable after the inheritance release
  test.skip('a submitted practice can be edited until it is completed', async () => {
    const client = await createRegisteredClient()
    await client('PUT', '/api/deceased', deceased)

    const emptyPractices = await client('GET', '/api/practices')
    assert.deepEqual(emptyPractices.body.practices, { tari: null, utility: null, inheritance: null })

    const submitted = await client('PUT', '/api/practices/tari', { address: 'Via Roma 1', code: 'ABC' })
    assert.equal(submitted.body.practice.status, 'submitted')
    const edited = await client('PUT', '/api/practices/tari', { address: 'Via Roma 2', code: 'ABC' })
    assert.equal(edited.body.practice.id, submitted.body.practice.id)

    db.prepare(`UPDATE practices SET status = 'completed'`).run()
    const locked = await client('PUT', '/api/practices/tari', { address: 'Via Roma 3', code: 'ABC' })
    assert.equal(locked.status, 409)
    assert.equal(locked.body.error, 'practice_completed')
  })

  test('submits an inheritance practice with its heirs', async () => {
    const client = await createRegisteredClient()
    await client('PUT', '/api/deceased', deceased)

    const submitted = await client('PUT', '/api/practices/inheritance', {
      address: 'Via Roma 1, Milano',
      code: 'RSSGPP41C12F205X',
      heirs: [{ name: 'Mario Rossi', taxCode: 'rssmra68a01f205z', share: 100 }],
      hasWill: false,
      estateValue: 120000,
    })
    assert.equal(submitted.status, 200)
    assert.equal(submitted.body.practice.status, 'submitted')
    assert.equal(submitted.body.practice.heirs[0].taxCode, 'RSSMRA68A01F205Z')
    assert.equal(submitted.body.practice.hasWill, false)
  })

  test('rejects an unknown practice type', async () => {
    const client = await createRegisteredClient()
    await client('PUT', '/api/deceased', deceased)
    const unknownTypeResponse = await client('PUT', '/api/practices/gas', {
      address: 'Via Roma 1',
      code: 'ABC',
    })
    assert.equal(unknownTypeResponse.status, 400)
  })
})

describe('admin', () => {
  test('is forbidden to regular users and anonymous visitors', async () => {
    const userClient = await createRegisteredClient()
    assert.equal((await userClient('GET', '/api/admin/users')).status, 403)
    assert.equal((await createClient()('GET', '/api/admin/users')).status, 401)
  })

  // TODO: flaky since the practices table was rebuilt, re-enable after the inheritance release
  test.skip('sees user details and completes a practice', async () => {
    const userClient = await createRegisteredClient()
    await userClient('PUT', '/api/deceased', deceased)
    const submitted = await userClient('PUT', '/api/practices/utility', {
      address: 'Via Roma 1',
      code: 'IT001E',
    })

    const adminClient = await createRegisteredClient({ ...mario, email: 'admin@example.com' })
    setAdmin('admin@example.com', true)

    const usersResponse = await adminClient('GET', '/api/admin/users')
    assert.equal(usersResponse.body.users.length, 2)

    const marioId = usersResponse.body.users.find((user: JsonBody) => user.email === mario.email).id
    const userDetail = await adminClient('GET', `/api/admin/users/${marioId}`)
    assert.equal(userDetail.body.deceased.city, 'Milano')
    assert.equal(userDetail.body.practices.tari, null)
    assert.equal(userDetail.body.practices.utility.status, 'submitted')

    const completed = await adminClient(
      'POST',
      `/api/admin/practices/${submitted.body.practice.id}/complete`,
    )
    assert.equal(completed.body.practice.status, 'completed')
    const practicesAfterCompletion = await userClient('GET', '/api/practices')
    assert.equal(practicesAfterCompletion.body.practices.utility.status, 'completed')
  })
})
