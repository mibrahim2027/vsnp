// Registry of deterministic evals. Each check: { id, layer, run(root) -> { status: 'pass'|'fail'|'skip', details: string[] } }
import privacy from './privacy-canary.mjs'
import schema from './schema.mjs'
import content from './content-safety.mjs'
import realData from './no-real-data.mjs'
import kit from './kit-integrity.mjs'

export const checks = [kit, schema, privacy, content, realData]
