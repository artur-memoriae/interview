import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const databasePath = process.env.DATABASE_PATH ?? 'data/app.db'

if (databasePath !== ':memory:') {
  mkdirSync(dirname(databasePath), { recursive: true })
}

export const db = new DatabaseSync(databasePath)

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
`)

// Append new migrations to the end; never edit one that has already run.
// The database's user_version records how many have been applied.
const migrations: string[] = [
  `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    registered_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    name TEXT NOT NULL,
    surname TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0 CHECK (is_admin IN (0, 1))
  );

  CREATE TABLE deceased (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    surname TEXT NOT NULL,
    date_of_death TEXT NOT NULL,
    city TEXT NOT NULL
  );

  CREATE TABLE practices (
    id INTEGER PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('tari', 'utility')),
    address TEXT NOT NULL,
    code TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('new', 'submitted', 'completed')),
    deceased_id INTEGER NOT NULL REFERENCES deceased (id) ON DELETE CASCADE,
    UNIQUE (deceased_id, type)
  );
  `,
  // Inheritance practices. SQLite cannot alter a CHECK constraint, so the
  // practices table is rebuilt with the new type and the inheritance columns.
  `
  CREATE TABLE practices_next (
    id INTEGER PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('tari', 'utility', 'inheritance')),
    address TEXT NOT NULL,
    code TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('new', 'submitted', 'completed')),
    deceased_id INTEGER NOT NULL REFERENCES deceased (id) ON DELETE CASCADE,
    heirs TEXT NOT NULL,
    has_will INTEGER CHECK (has_will IN (0, 1)),
    estate_value INTEGER,
    UNIQUE (deceased_id, type)
  );

  INSERT INTO practices_next (id, type, address, code, status, deceased_id, heirs)
  SELECT id, type, address, code, status, deceased_id, '[]' FROM practices;

  DROP TABLE practices;
  ALTER TABLE practices_next RENAME TO practices;
  `,
]

/** Applies pending migrations; returns true if the database was brand new. */
function migrate(): boolean {
  const { user_version: appliedMigrationCount } = db.prepare('PRAGMA user_version').get() as {
    user_version: number
  }

  for (
    let migrationIndex = appliedMigrationCount;
    migrationIndex < migrations.length;
    migrationIndex++
  ) {
    db.exec('BEGIN')
    try {
      db.exec(migrations[migrationIndex]!)
      db.exec(`PRAGMA user_version = ${migrationIndex + 1}`)
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  return appliedMigrationCount === 0
}

export const isNewDatabase = migrate()
