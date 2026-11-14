import FormAlert from '@/app/(public)/_components/FormAlert'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

describe('FormAlert (spec M1-05 AC-10, M1-06 AC-6, AC-10)', () => {
  it('is an alert with the message', () => {
    render(<FormAlert>Please check the marked fields.</FormAlert>)

    expect(screen.getByRole('alert')).toHaveTextContent('Please check the marked fields.')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('ends with a WhatsApp link when asked', () => {
    render(<FormAlert withWhatsApp>Please try again later, or send your request on</FormAlert>)

    expect(screen.getByRole('alert')).toHaveTextContent('Please try again later, or send your request on WhatsApp.')
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
  })
})
