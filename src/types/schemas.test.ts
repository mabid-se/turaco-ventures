// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { healthyResponse } from '@/test/handlers/health'
import openapi from '../../openapi/openapi.json'
import { endpoints, schemas } from './schemas'

describe('generated schemas', () => {
  it('exports a zod schema for every component schema', () => {
    const componentNames = Object.keys(openapi.components.schemas).sort()

    expect(Object.keys(schemas).sort()).toEqual(componentNames)
    for (const schema of Object.values(schemas)) {
      expect(schema.safeParse).toBeTypeOf('function')
    }
  })

  it('accepts the healthy response and rejects a wrong field type', () => {
    expect(schemas.HealthResponseDto.safeParse(healthyResponse).success).toBe(true)
    expect(schemas.HealthResponseDto.safeParse({ ...healthyResponse, status: 200 }).success).toBe(false)
  })

  it('lists every operation with its response and error schemas', () => {
    // The generator writes path parameters as :slug (openapi.json has {slug}) and sorts the list by path (spec M1-01
    // sync), so both sides are compared in one format and order.
    const byAlias = (a: { alias: string }, b: { alias: string }) => a.alias.localeCompare(b.alias)
    const operations = Object.entries(openapi.paths)
      .flatMap(([path, methods]) =>
        Object.values(methods).map((operation) => ({
          path: path.replace(/\{(\w+)\}/g, ':$1'),
          alias: operation.operationId,
        })),
      )
      .sort(byAlias)

    expect(endpoints.map(({ path, alias }) => ({ path, alias })).sort(byAlias)).toEqual(operations)

    const health = endpoints.find((endpoint) => endpoint.alias === 'HealthController_check')
    expect(health?.method).toBe('get')
    expect(health?.response.safeParse(healthyResponse).success).toBe(true)
    expect(health?.errors.map((error) => error.status)).toEqual([503])
  })

  it('imports only zod', () => {
    const source = readFileSync(new URL('./schemas.ts', import.meta.url), 'utf8')
    const imports = [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1])

    expect(imports).toEqual(['zod'])
  })
})
