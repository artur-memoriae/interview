import { db } from '../db.js'

export type User = {
  id: number
  registeredAt: string
  name: string
  surname: string
  email: string
  isAdmin: boolean
}

/** A user exactly as stored in the `users` table. */
type UserRecord = {
  id: number
  registered_at: string
  name: string
  surname: string
  email: string
  password_hash: string
  is_admin: number
}

const toUser = (userRecord: UserRecord): User => ({
  id: userRecord.id,
  registeredAt: userRecord.registered_at,
  name: userRecord.name,
  surname: userRecord.surname,
  email: userRecord.email,
  isAdmin: userRecord.is_admin === 1,
})

export function findUserById(userId: number): User | undefined {
  const userRecord = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
    | UserRecord
    | undefined
  return userRecord && toUser(userRecord)
}

export function findUserWithPasswordByEmail(
  email: string,
): { user: User; passwordHash: string } | undefined {
  const userRecord = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | UserRecord
    | undefined
  return userRecord && { user: toUser(userRecord), passwordHash: userRecord.password_hash }
}

export function emailExists(email: string): boolean {
  return db.prepare('SELECT 1 FROM users WHERE email = ?').get(email) !== undefined
}

export function createUser(newUser: {
  name: string
  surname: string
  email: string
  passwordHash: string
}): User {
  const userRecord = db
    .prepare(
      `INSERT INTO users (name, surname, email, password_hash)
       VALUES (?, ?, ?, ?)
       RETURNING *`,
    )
    .get(newUser.name, newUser.surname, newUser.email, newUser.passwordHash) as UserRecord
  return toUser(userRecord)
}

export function listUsers(): User[] {
  const userRecords = db
    .prepare('SELECT * FROM users ORDER BY registered_at DESC, id DESC')
    .all() as UserRecord[]
  return userRecords.map(toUser)
}

/** Grants or revokes admin rights; returns false if no user has that email. */
export function setAdmin(email: string, isAdmin: boolean): boolean {
  const updateResult = db
    .prepare('UPDATE users SET is_admin = ? WHERE email = ?')
    .run(isAdmin ? 1 : 0, email)
  return updateResult.changes > 0
}
