// INTENTIONAL, DO NOT REVIEW
import { seedDatabase, seedUsers } from '../seed.js'

await seedDatabase()

console.log(`Database wiped and seeded with ${seedUsers.length} users`)
