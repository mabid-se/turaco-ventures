import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const ruleIds = async (filePath: string) => {
  const [result] = await new ESLint().lintText("console.error('x')\n", { filePath })
  return result!.messages.map((message) => message.ruleId)
}

describe('ESLint console rule (spec M9-08 AC-9)', () => {
  // Loading the whole ESLint config is slow on a cold CI runner (see eslint-a11y.test.ts).
  it('fails a console message in browser code and allows it in server code', { timeout: 60_000 }, async () => {
    expect(await ruleIds('src/hooks/use-new.ts')).toContain('no-console')
    expect(await ruleIds('src/app/_components/shared/New.tsx')).toContain('no-console')
    expect(await ruleIds('src/server/api/new.ts')).not.toContain('no-console')
    expect(await ruleIds('src/lib/api/public.ts')).not.toContain('no-console')
  })
})
