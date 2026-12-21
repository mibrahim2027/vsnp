#!/usr/bin/env node
// Post-deploy smoke & privacy verifier for live Cloudflare Pages URLs.
// Usage: node scripts/verify-live.mjs <https://vsnp.pages.dev>
import { pathToFileURL } from 'node:url'

export const FORBIDDEN_KEYS = [
  'privateComment',
  'private_comment',
  'comment',
  'comments',
  'rating',
  'ratings',
  'consent',
  'published',
  'contact',
  'report',
  'reports',
  'submission',
  'submissions',
  'rawComment',
  'sourceRow',
  'email',
  'reporterPhone',
]

function scanKeys(value, path, errors) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => scanKeys(item, `${path}[${index}]`, errors))
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.includes(key)) {
        errors.push(`forbidden private key "${key}" at ${path}.${key}`)
      }
      scanKeys(child, `${path}.${key}`, errors)
    }
  }
}

/** Validate public listings array for non-empty content, zero private keys, and zero canary leaks. */
export function checkPublicListings(data) {
  const errors = []
  if (!Array.isArray(data)) {
    return { ok: false, count: 0, cities: 0, errors: ['listings.json is not a JSON array'] }
  }
  if (data.length === 0) {
    return { ok: false, count: 0, cities: 0, errors: ['listings.json is empty'] }
  }

  scanKeys(data, '$', errors)

  const raw = JSON.stringify(data)
  if (raw.includes('CANARY_')) {
    errors.push('listings.json contains a CANARY_ marker')
  }

  const citySet = new Set(data.map((item) => item?.city).filter(Boolean))
  return {
    ok: errors.length === 0,
    count: data.length,
    cities: citySet.size,
    errors,
  }
}

/** Verify SPA routes return HTTP 200 and live /listings.json passes privacy checks. */
export async function verifyLive(baseUrl, fetcher = fetch) {
  const cleanBase = baseUrl.replace(/\/+$/, '')
  const errors = []

  for (const route of ['/', '/find', '/emergency']) {
    try {
      const res = await fetcher(`${cleanBase}${route}`)
      if (res.status !== 200) {
        errors.push(`route ${route} returned HTTP ${res.status}`)
      }
    } catch (err) {
      errors.push(`route ${route} failed: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  let count = 0
  let cities = 0
  try {
    const res = await fetcher(`${cleanBase}/listings.json`)
    if (res.status !== 200) {
      errors.push(`/listings.json returned HTTP ${res.status}`)
    } else {
      const data = await res.json()
      const check = checkPublicListings(data)
      count = check.count
      cities = check.cities
      errors.push(...check.errors)
    }
  } catch (err) {
    errors.push(`/listings.json failed: ${err instanceof Error ? err.message : String(err)}`)
  }

  return { ok: errors.length === 0, count, cities, errors }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const url = process.argv[2]
  if (!url) {
    console.error('usage: node scripts/verify-live.mjs <https://url>')
    process.exit(1)
  }

  verifyLive(url)
    .then((result) => {
      if (!result.ok) {
        console.error('verify-live: FAIL')
        for (const err of result.errors) console.error(`  - ${err}`)
        process.exit(1)
      }
      console.log(`verify-live: ok (${result.count} listings across ${result.cities} cities at ${url})`)
    })
    .catch((err) => {
      console.error(`verify-live: FAIL (${err instanceof Error ? err.message : String(err)})`)
      process.exit(1)
    })
}
