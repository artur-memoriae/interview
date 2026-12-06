// INTENTIONAL, DO NOT REVIEW
import { setAdmin } from '../data/users.js'

const email = process.argv[2]

if (!email) {
  console.error('Usage: pnpm demote <email>')
  process.exit(1)
}

if (setAdmin(email, false)) {
  console.log(`${email} is no longer an admin.`)
} else {
  console.error(`No user registered with email ${email}.`)
  process.exit(1)
}
