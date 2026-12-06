import { db } from '../db.js'

export type Deceased = {
  id: number
  userId: number
  name: string
  surname: string
  dateOfDeath: string
  city: string
}

export type DeceasedDetails = Omit<Deceased, 'id' | 'userId'>

/** A deceased exactly as stored in the `deceased` table. */
type DeceasedRecord = {
  id: number
  user_id: number
  name: string
  surname: string
  date_of_death: string
  city: string
}

const toDeceased = (deceasedRecord: DeceasedRecord): Deceased => ({
  id: deceasedRecord.id,
  userId: deceasedRecord.user_id,
  name: deceasedRecord.name,
  surname: deceasedRecord.surname,
  dateOfDeath: deceasedRecord.date_of_death,
  city: deceasedRecord.city,
})

export function findDeceasedByUserId(userId: number): Deceased | null {
  const deceasedRecord = db.prepare('SELECT * FROM deceased WHERE user_id = ?').get(userId) as
    | DeceasedRecord
    | undefined
  return deceasedRecord ? toDeceased(deceasedRecord) : null
}

/** Creates the user's deceased, or overwrites it if the user already saved one. */
export function saveDeceased(userId: number, deceasedDetails: DeceasedDetails): Deceased {
  const deceasedRecord = db
    .prepare(
      `INSERT INTO deceased (user_id, name, surname, date_of_death, city)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         name = excluded.name,
         surname = excluded.surname,
         date_of_death = excluded.date_of_death,
         city = excluded.city
       RETURNING *`,
    )
    .get(
      userId,
      deceasedDetails.name,
      deceasedDetails.surname,
      deceasedDetails.dateOfDeath,
      deceasedDetails.city,
    ) as DeceasedRecord
  return toDeceased(deceasedRecord)
}

export function findDeceasedById(deceasedId: number): Deceased | null {
  const deceasedRecord = db.prepare('SELECT * FROM deceased WHERE id = ?').get(deceasedId) as
    | DeceasedRecord
    | undefined
  return deceasedRecord ? toDeceased(deceasedRecord) : null
}
