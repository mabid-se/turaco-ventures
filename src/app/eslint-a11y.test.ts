import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

/** A component with the markup mistakes the full jsx-a11y rules catch and Next's own subset does not (spec M7-01). */
const BAD = `const Bad = () => (
  <div>
    <label>Name</label>
    <input />
    <div onClick={() => undefined}>Open</div>
    <a href="#">Read more</a>
  </div>
)

export default Bad
`

const ruleIds = async () => {
  const eslint = new ESLint()
  const [result] = await eslint.lintText(BAD, { filePath: 'src/app/_components/shared/Bad.tsx' })
  return new Set(result!.messages.map((message) => message.ruleId))
}

/**
 * Loading the whole ESLint config and its plugins takes about 3 seconds here and over 18 on a cold CI runner, past
 * the 15-second default in vitest.config.mts, so this one test gets a minute.
 */
const LINT_TIMEOUT_MS = 60_000

describe('ESLint accessibility rules (spec M7-01 AC-11, Q2 B)', () => {
  it(
    'fails a label with no control, a clickable div and an empty link target',
    { timeout: LINT_TIMEOUT_MS },
    async () => {
      const ids = await ruleIds()

      expect(ids).toContain('jsx-a11y/label-has-associated-control')
      expect(ids).toContain('jsx-a11y/click-events-have-key-events')
      expect(ids).toContain('jsx-a11y/no-static-element-interactions')
      expect(ids).toContain('jsx-a11y/anchor-is-valid')
    },
  )
})
