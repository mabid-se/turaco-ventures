import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import AppError from './error'

describe('app error page (spec M2-03 Error behavior)', () => {
  it('says the server could not be reached and tries again', async () => {
    const retry = vi.fn()
    render(<AppError error={new Error('down')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not reach the server' })).toBeInTheDocument()
    expect(screen.getByText('Please try again in a minute.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })
})
