import { saveDeceased } from './data/deceased.js'
import {
  completePractice,
  submitPractice,
  type PracticeDetails,
  type PracticeType,
} from './data/practices.js'
import { createUser, setAdmin } from './data/users.js'
import { db } from './db.js'
import { hashPassword } from './lib/password.js'

export const SEED_PASSWORD = 'password123'

type SeedPractice = PracticeDetails & { type: PracticeType; completed?: boolean }

type SeedUser = {
  name: string
  surname: string
  email: string
  isAdmin?: boolean
  deceased?: { name: string; surname: string; dateOfDeath: string; city: string }
  practices?: SeedPractice[]
}

export const seedUsers: SeedUser[] = [
  {
    name: 'Anna',
    surname: 'Bianchi',
    email: 'admin@example.com',
    isAdmin: true,
  },
  {
    name: 'Mario',
    surname: 'Rossi',
    email: 'mario@example.com',
    deceased: { name: 'Giuseppe', surname: 'Rossi', dateOfDeath: '2026-10-14', city: 'Milano' },
    practices: [
      { type: 'tari', address: 'Via Torino 12, 20123 Milano', code: 'TARI-MI-0048213', heirs: [] },
      { type: 'utility', address: 'Via Torino 12, 20123 Milano', code: 'IT001E04829137', heirs: [] },
      {
        type: 'inheritance',
        address: 'Via Torino 12, 20123 Milano',
        code: 'RSSGPP41C12F205X',
        heirs: [
          { name: 'Mario Rossi', taxCode: 'RSSMRA68A01F205Z', share: 50 },
          { name: 'Elena Rossi', taxCode: 'RSSLNE71D45F205K', share: 50 },
        ],
        hasWill: false,
        estateValue: 185000,
      },
    ],
  },
  {
    name: 'Lucia',
    surname: 'Verdi',
    email: 'lucia@example.com',
    deceased: { name: 'Carla', surname: 'Verdi', dateOfDeath: '2026-08-02', city: 'Roma' },
    practices: [
      {
        type: 'tari',
        address: 'Via Appia Nuova 210, 00183 Roma',
        code: 'TARI-RM-1173904',
        heirs: [],
        completed: true,
      },
      {
        type: 'utility',
        address: 'Via Appia Nuova 210, 00183 Roma',
        code: 'IT002E91836420',
        heirs: [],
      },
      {
        type: 'inheritance',
        address: 'Via Appia Nuova 210, 00183 Roma',
        code: 'VRDCRL38M52H501W',
        heirs: [
          { name: 'Lucia Verdi', taxCode: 'VRDLCU70A41H501Y', share: 60 },
          { name: 'Marco Verdi', taxCode: 'VRDMRC66P12H501T', share: 40 },
        ],
        hasWill: true,
        estateValue: 320000,
      },
    ],
  },
  {
    name: 'Paolo',
    surname: 'Esposito',
    email: 'paolo@example.com',
  },
]

/** Deletes all data and fills the database with the test users above. */
export async function seedDatabase(): Promise<void> {
  // Hashing is async, so do it before opening the (synchronous) transaction.
  const passwordHash = await hashPassword(SEED_PASSWORD)

  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM practices; DELETE FROM deceased; DELETE FROM users;')

    const seedPractices: { deceasedId: number; seedPractice: SeedPractice }[] = []
    for (const seedUser of seedUsers) {
      const createdUser = createUser({
        name: seedUser.name,
        surname: seedUser.surname,
        email: seedUser.email,
        passwordHash,
      })
      if (seedUser.isAdmin) setAdmin(createdUser.email, true)
      if (!seedUser.deceased) continue

      const deceased = saveDeceased(createdUser.id, seedUser.deceased)
      for (const seedPractice of seedUser.practices ?? []) {
        seedPractices.push({ deceasedId: deceased.id, seedPractice })
      }
    }

    // Inheritance practices first, so they get the lowest ids (1, 2, …).
    seedPractices.sort(
      (first, second) =>
        Number(second.seedPractice.type === 'inheritance') -
        Number(first.seedPractice.type === 'inheritance'),
    )
    for (const { deceasedId, seedPractice } of seedPractices) {
      const { type, completed, ...practiceDetails } = seedPractice
      const practice = submitPractice(deceasedId, type, practiceDetails)!
      if (completed) completePractice(practice.id)
    }

    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
