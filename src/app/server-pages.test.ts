// @vitest-environment node
import { relative, SOURCE_FILES } from '@/test/tailwind-sources'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/*
  A server page cannot read a value from a 'use client' file: the build gives it a placeholder, and the page answers
  500 (My bookings did, found in M9-02). Hooks are such files, so a page takes only types from them.
*/

const onlyTypes = (statement: string) => {
  const names = /\{([\s\S]*)\}/.exec(statement)?.[1]?.split(',') ?? ['']
  return names.map((name) => name.trim()).every((name) => name === '' || name.startsWith('type '))
}

describe('server pages', () => {
  it('take no values from the hooks, which run only in the browser', () => {
    const pages = SOURCE_FILES.filter((file) => /[\\/](page|layout|not-found)\.tsx$/.test(file))
    expect(pages.length).toBeGreaterThan(40)

    const broken = pages.filter((file) => {
      const source = readFileSync(file, 'utf8')
      const imports = source.match(/^import [\s\S]*?from '[^']+'/gm) ?? []
      return (
        !source.startsWith("'use client'") &&
        imports.some(
          (statement) => statement.includes("'@/hooks/") && !/^import type /.test(statement) && !onlyTypes(statement),
        )
      )
    })

    expect(broken.map(relative)).toEqual([])
  })
})
