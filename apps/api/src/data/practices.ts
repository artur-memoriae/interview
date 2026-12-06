import { db } from '../db.js'

export const practiceTypes = ['tari', 'utility'] as const
export type PracticeType = (typeof practiceTypes)[number]

// "new" is the state of a practice the user has not filled in yet; a stored
// practice starts as "submitted" and an admin moves it to "completed".
export type PracticeStatus = 'new' | 'submitted' | 'completed'

export type Practice = {
  id: number
  type: PracticeType
  address: string
  code: string
  status: PracticeStatus
  deceasedId: number
}

export type PracticeDetails = Pick<Practice, 'address' | 'code'>

export type PracticesByType = Record<PracticeType, Practice | null>

/** A practice exactly as stored in the `practices` table. */
type PracticeRecord = {
  id: number
  type: PracticeType
  address: string
  code: string
  status: PracticeStatus
  deceased_id: number
}

const toPractice = (practiceRecord: PracticeRecord): Practice => ({
  id: practiceRecord.id,
  type: practiceRecord.type,
  address: practiceRecord.address,
  code: practiceRecord.code,
  status: practiceRecord.status,
  deceasedId: practiceRecord.deceased_id,
})

export const createEmptyPracticesByType = (): PracticesByType => ({ tari: null, utility: null })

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

/** Creates or updates the practice; returns null if it is already completed. */
export function submitPractice(
  deceasedId: number,
  practiceType: PracticeType,
  practiceDetails: PracticeDetails,
): Practice | null {
  const practiceRecord = db
    .prepare(
      `INSERT INTO practices (type, address, code, status, deceased_id)
       VALUES (?, ?, ?, 'submitted', ?)
       ON CONFLICT (deceased_id, type) DO UPDATE SET
         address = excluded.address,
         code = excluded.code
       WHERE practices.status != 'completed'
       RETURNING *`,
    )
    .get(practiceType, practiceDetails.address, practiceDetails.code, deceasedId) as
    | PracticeRecord
    | undefined
  return practiceRecord ? toPractice(practiceRecord) : null
}

/** Marks the practice as completed; returns null if no practice has that id. */
export function completePractice(practiceId: number): Practice | null {
  const practiceRecord = db
    .prepare(`UPDATE practices SET status = 'completed' WHERE id = ? RETURNING *`)
    .get(practiceId) as PracticeRecord | undefined
  return practiceRecord ? toPractice(practiceRecord) : null
}
