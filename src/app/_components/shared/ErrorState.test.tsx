import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ErrorState } from './ErrorState'

describe('ErrorState', () => {
  it('has role alert, the default title and Try again with onRetry', async () => {
    const onRetry = vi.fn()
    render(<ErrorState message="We could not load the hotels." onRetry={onRetry} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Something went wrong')
    expect(alert).toHaveTextContent('We could not load the hotels.')

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('takes a title and has no button without onRetry', () => {
    render(<ErrorState title="No connection" message="Check your internet and try again." />)

    expect(screen.getByRole('alert')).toHaveTextContent('No connection')
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })
})
