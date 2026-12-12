import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { WHATSAPP_LINK } from '@/lib/constants'
import FormLoadStatus from './FormLoadStatus'

describe('FormLoadStatus (spec M7-02 AC-7)', () => {
  it('shows a loading state while the form loads', () => {
    render(<FormLoadStatus failed={false} onRetry={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent('Opening the form')
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('says the form could not open, with Try again and WhatsApp', async () => {
    const retry = vi.fn()
    render(<FormLoadStatus failed onRetry={retry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('We could not open the form')
    expect(screen.getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute('href', WHATSAPP_LINK)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })
})
