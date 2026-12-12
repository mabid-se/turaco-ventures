import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { axeViolations } from './axe'

describe('axeViolations (spec M7-01 AC-11)', () => {
  it('names the rule and the element when a field has no label', async () => {
    const { container } = render(<input id="nameless" />)

    expect(await axeViolations(container)).toEqual([expect.stringMatching(/^label: .*#nameless/)])
  })

  it('finds nothing in a labelled field', async () => {
    const { container } = render(
      <label>
        Name <input />
      </label>,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
