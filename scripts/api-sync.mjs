import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'

// The API repo sits next to this one. API_REPO_DIR points elsewhere when needed.
const apiRepoDir = process.env.API_REPO_DIR ?? '../turaco-ventures-api'
const source = path.join(apiRepoDir, 'openapi.json')

if (!existsSync(source)) {
  console.error(`openapi.json not found at ${path.resolve(source)}`)
  console.error('Set API_REPO_DIR to the API repo folder, or run openapi:export there first.')
  process.exit(1)
}

mkdirSync('openapi', { recursive: true })
copyFileSync(source, 'openapi/openapi.json')
console.log(`Copied ${source} to openapi/openapi.json`)
