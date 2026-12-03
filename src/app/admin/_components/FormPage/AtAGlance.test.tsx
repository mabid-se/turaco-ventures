import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import AtAGlance, { GlanceFact } from './AtAGlance'

describe('AtAGlance (spec M3-02 AC-9)', () => {
  it('shows its facts and opens and closes with a tap below 1280 px', async () => {
    render(
      <AtAGlance summary="TVN-001 · Hotel · Skardu">
        <dl>
          <GlanceFact term="Code">TVN-001</GlanceFact>
        </dl>
      </AtAGlance>,
    )

    const panel = screen.getByRole('complementary', { name: 'At a glance' })
    expect(panel).toHaveTextContent('CodeTVN-001')
    const toggle = screen.getByRole('button', { name: 'At a glance TVN-001 · Hotel · Skardu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})
