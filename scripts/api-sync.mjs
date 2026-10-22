import { copyFileSync, mkdirSync } from 'node:fs'

mkdirSync('openapi', { recursive: true })
copyFileSync('../turaco-api/openapi.json', 'openapi/openapi.json')
console.log('Copied openapi.json from ../turaco-api')
