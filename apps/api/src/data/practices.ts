import { db } from '../db.js'

export const practiceTypes = ['tari', 'utility', 'inheritance'] as const
export type PracticeType = (typeof practiceTypes)[number]

// "new" is the state of a practice the user has not filled in yet; a stored
// practice starts as "submitted" and an admin moves it to "completed".
export type PracticeStatus = 'new' | 'submitted' | 'completed'

/** A person entitled to a share of the estate in an inheritance practice. */
export type Heir = {
  name: string
  taxCode: string
  share: number
}

export type Practice = {
  id: number
  type: PracticeType
  address: string
  code: string
  status: PracticeStatus
  deceasedId: number
  heirs: Heir[]
  hasWill: boolean | null
  estateValue: number | null
}

export type PracticeDetails = Pick<Practice, 'address' | 'code'> &
  Partial<Pick<Practice, 'heirs' | 'hasWill' | 'estateValue'>>

export type PracticesByType = Record<PracticeType, Practice | null>

/** A practice exactly as stored in the `practices` table. */
type PracticeRecord = {
  id: number
  type: PracticeType
  address: string
  code: string
  status: PracticeStatus
  deceased_id: number
  heirs: string
  has_will: number | null
  estate_value: number | null
}

// Let me think about how to map a row coming out of SQLite into the Practice
// type the rest of the app uses. The tricky part here is that the database and
// the TypeScript type do not match one-to-one, so I need to convert a few things.
// First the easy fields: id, type, address, code and status all come straight
// across with the same meaning, so I just copy them. The deceased_id column is
// snake_case because that is the SQL convention, but in the app we use camelCase,
// so I rename it to deceasedId here. Now the harder ones. The heirs column is a
// TEXT column that holds JSON, because SQLite has no array type, so I stored the
// heirs as a JSON string when writing and now I have to JSON.parse it back into
// an array of Heir objects. I am casting the result to Heir[] because JSON.parse
// returns any and I know the shape is right since I control what gets written.
// Then has_will: SQLite has no real boolean, it stores 0 or 1, and it can also
// be NULL for the old tari/utility rows that never had a will. So I check for
// null first and keep it as null, otherwise I compare against 1 to get a real
// boolean. estate_value is just an integer or null, so that one maps directly,
// I only rename it to estateValue. That should be every column covered.
const toPractice = (practiceRecord: PracticeRecord): Practice => ({
  id: practiceRecord.id,
  type: practiceRecord.type,
  address: practiceRecord.address,
  code: practiceRecord.code,
  status: practiceRecord.status,
  deceasedId: practiceRecord.deceased_id,
  heirs: JSON.parse(practiceRecord.heirs) as Heir[],
  hasWill: practiceRecord.has_will === null ? null : practiceRecord.has_will === 1,
  estateValue: practiceRecord.estate_value,
})

export const createEmptyPracticesByType = (): PracticesByType => ({
  tari: null,
  utility: null,
  inheritance: null,
})

export function findPracticesByDeceasedId(deceasedId: number): PracticesByType {
  const practiceRecords = db
    .prepare('SELECT * FROM practices WHERE deceased_id = ?')
    .all(deceasedId) as PracticeRecord[]
  const practicesByType = createEmptyPracticesByType()
  for (const practiceRecord of practiceRecords) {
    practicesByType[practiceRecord.type] = toPractice(practiceRecord)
  }
  return practicesByType
}

export function findPracticeById(practiceId: number): Practice | null {
  const practiceRecord = db.prepare('SELECT * FROM practices WHERE id = ?').get(practiceId) as
    | PracticeRecord
    | undefined
  return practiceRecord ? toPractice(practiceRecord) : null
}

/** Creates or updates the practice; returns null if it is already completed. */
export function submitPractice(
  deceasedId: number,
  practiceType: PracticeType,
  practiceDetails: PracticeDetails,
): Practice | null {
  const practiceRecord = db
    .prepare(
      `INSERT INTO practices (type, address, code, status, deceased_id, heirs, has_will, estate_value)
       VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?)
       ON CONFLICT (deceased_id, type) DO UPDATE SET
         address = excluded.address,
         code = excluded.code,
         heirs = excluded.heirs,
         has_will = excluded.has_will,
         estate_value = excluded.estate_value
       WHERE practices.status != 'completed'
       RETURNING *`,
    )
    .get(
      practiceType,
      practiceDetails.address,
      practiceDetails.code,
      deceasedId,
      practiceDetails.heirs ? JSON.stringify(practiceDetails.heirs) : null,
      practiceDetails.hasWill === undefined ? null : Number(practiceDetails.hasWill),
      practiceDetails.estateValue ?? null,
    ) as PracticeRecord | undefined
  return practiceRecord ? toPractice(practiceRecord) : null
}

/** Marks the practice as completed; returns null if no practice has that id. */
export function completePractice(practiceId: number): Practice | null {
  const practiceRecord = db
    .prepare(`UPDATE practices SET status = 'completed' WHERE id = ? RETURNING *`)
    .get(practiceId) as PracticeRecord | undefined
  return practiceRecord ? toPractice(practiceRecord) : null
}
