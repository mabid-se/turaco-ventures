import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import LinesField from './LinesField'
import { axeViolations } from '@/test/axe'

const Harness = ({ initial, max = 20, count }: { initial: string[]; max?: number; count?: string }) => {
  const [lines, setLines] = useState(initial)
  return (
    <>
      <LinesField
        legend="Travel tips"
        hint="Up to 20 tips, in the order shown on the page."
        addLabel="Add a tip"
        placeholder="One short tip"
        max={max}
        count={count}
        value={lines}
        onChange={setLines}
        errors={[undefined, 'Use 200 characters or fewer']}
      />
      <output aria-label="Lines">{lines.join(' | ')}</output>
    </>
  )
}

const saved = () => screen.getByRole('status', { name: 'Lines' })

describe('LinesField legend (spec M1-08 AC-2)', () => {
  it('shows "(optional)" in a muted regular span', () => {
    render(
      <LinesField
        legend="Travel tips (optional)"
        hint="Up to 20 tips."
        addLabel="Add a tip"
        placeholder="One short tip"
        max={20}
        value={['Carry cash']}
        onChange={() => undefined}
      />,
    )

    expect(screen.getByRole('group', { name: 'Travel tips (optional)' })).toBeInTheDocument()
    expect(screen.getByText('(optional)')).toHaveClass('font-normal', 'text-muted-foreground')
  })
})

describe('LinesField, a short list of lines (spec M3-03 AC-5)', () => {
  it('shows each line with its count and a message under a bad line', () => {
    render(<Harness initial={['Carry cash', 'Start early']} />)

    expect(screen.getByRole('group', { name: 'Travel tips' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Travel tips 1' })).toHaveValue('Carry cash')
    expect(screen.getByText('2 of 20')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Travel tips 2' })).toHaveAccessibleDescription(
      'Use 200 characters or fewer',
    )
  })

  it('adds, edits, moves and removes lines', async () => {
    render(<Harness initial={['Carry cash', 'Start early']} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add a tip' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Travel tips 3' }), 'Book jeeps')
    await userEvent.click(screen.getByRole('button', { name: 'Move line 3 up' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove line 1' }))

    expect(saved()).toHaveTextContent('Book jeeps | Start early')
    expect(screen.getByRole('button', { name: 'Move line 1 up' })).toBeDisabled()
  })

  it('shows a shared count in place of its own, for lists that share one limit (spec M3-07 AC-6)', () => {
    render(<Harness initial={['One', 'Two']} max={31} count="9 of 40" />)

    expect(screen.getByText('9 of 40')).toBeInTheDocument()
    expect(screen.queryByText('2 of 31')).not.toBeInTheDocument()
  })

  it('stops adding at the most lines allowed', () => {
    render(<Harness initial={['One', 'Two']} max={2} />)

    expect(screen.getByRole('button', { name: 'Add a tip' })).toBeDisabled()
  })
})

describe('LinesField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(<Harness initial={['Carry cash', 'Start early']} />)

    expect(await axeViolations(container)).toEqual([])
  })
})
