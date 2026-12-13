import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'

import MarkdownField from './MarkdownField'
import { axeViolations } from '@/test/axe'

const Harness = ({ initial = '', error }: { initial?: string; error?: string }) => {
  const [value, setValue] = useState(initial)
  return (
    <>
      <MarkdownField
        label="Description"
        required
        description="Bold, italic, lists and links. Shown on the destination page."
        maxLength={10000}
        value={value}
        onChange={setValue}
        error={error}
      />
      <output aria-label="Saved text">{value}</output>
    </>
  )
}

const editor = () => screen.findByRole('textbox', { name: 'Description' })

// The text editor is a large package. Loading it once here, with room for a busy machine, keeps that first load out
// of each test's 5 second limit.
beforeAll(() => import('@/app/_components/shared/form/MarkdownEditor'), 30_000)

describe('MarkdownField, the text editor (spec M3-03 AC-7, Q1 C)', () => {
  it('shows the saved Markdown formatted, with the label, hint and count', async () => {
    render(<Harness initial={'## Getting there\n\n**Bold** words'} />)

    const box = await editor()
    expect(within(box).getByRole('heading', { name: 'Getting there', level: 2 })).toBeInTheDocument()
    expect(within(box).getByText('Bold', { selector: 'strong, strong *' })).toBeInTheDocument()
    expect(screen.getByText('Bold, italic, lists and links. Shown on the destination page.')).toBeInTheDocument()
    expect(screen.getByText('32 / 10,000')).toBeInTheDocument()
  })

  it('offers headings, bold, italic, lists and links, and no underline', async () => {
    render(<Harness />)
    await editor()

    expect(screen.getByRole('combobox', { name: 'Block type' })).toBeInTheDocument()
    for (const name of ['Bold', 'Italic', 'Bulleted list', 'Numbered list']) {
      expect(screen.getByRole('radio', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Create link' })).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Underline' })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Check list' })).not.toBeInTheDocument()
  })

  it('hands back Markdown as staff type', async () => {
    render(<Harness initial="**Lakes**" />)
    const box = await editor()

    // jsdom puts the caret at the start of the text.
    await userEvent.click(box)
    await userEvent.keyboard('Big ')

    expect(await screen.findByText('13 / 10,000')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Saved text' })).toHaveTextContent('**Big Lakes**')
  })

  it('marks the editor invalid and shows the message', async () => {
    render(<Harness error="Enter the description" />)

    const box = await editor()
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter the description')).toBeInTheDocument()
  })
})

describe('MarkdownField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(<Harness error="Enter the description" />)
    await editor()

    expect(await axeViolations(container)).toEqual([])
  })
})
