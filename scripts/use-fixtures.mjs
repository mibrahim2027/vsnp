#!/usr/bin/env node
// Copy fixtures/listings.fake.json to public/listings.json so the app runs on fake data.
// Usage: npm run dev:fixtures
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'fixtures', 'listings.fake.json')
const dest = join(root, 'public', 'listings.json')

const parsed = JSON.parse(readFileSync(src, 'utf8'))
if (!Array.isArray(parsed)) {
  console.error(`use-fixtures: ${src} is not a JSON array`)
  process.exit(1)
}

mkdirSync(dirname(dest), { recursive: true })
writeFileSync(dest, JSON.stringify(parsed, null, 2) + '\n')
console.log(`use-fixtures: copied ${parsed.length} fake listings to public/listings.json`)
