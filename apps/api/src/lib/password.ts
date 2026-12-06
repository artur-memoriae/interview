import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keyLength: number,
) => Promise<Buffer>

const SALT_LENGTH_BYTES = 16
const KEY_LENGTH_BYTES = 64

/** Returns "salt:hash", both hex-encoded. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH_BYTES)
  const passwordHash = await scryptAsync(password, salt, KEY_LENGTH_BYTES)
  return `${salt.toString('hex')}:${passwordHash.toString('hex')}`
}

export async function verifyPassword(password: string, storedPasswordHash: string): Promise<boolean> {
  const [saltHex, hashHex] = storedPasswordHash.split(':')
  if (!saltHex || !hashHex) return false
  const expectedHash = Buffer.from(hashHex, 'hex')
  const actualHash = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expectedHash.length)
  return timingSafeEqual(actualHash, expectedHash)
}
