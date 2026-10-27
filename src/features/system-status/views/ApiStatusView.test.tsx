import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ApiStatusView } from './ApiStatusView'

const health = { status: 'ok', database: 'up', checkedAt: '2026-10-28T09:30:00.000Z' }

describe('ApiStatusView', () => {
  it('shows the loading state', () => {
    render(<ApiStatusView isLoading health={null} errorMessage={null} onRetry={vi.fn()} />)

    expect(screen.getByText('Checking the API...')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  })

  it('shows the healthy state with the formatted date', () => {
    render(<ApiStatusView isLoading={false} health={health} errorMessage={null} onRetry={vi.fn()} />)

    expect(screen.getByRole('heading', { level: 1, name: 'API status' })).toBeInTheDocument()
    expect(screen.getByText('API: ok')).toBeInTheDocument()
    expect(screen.getByText('Database: up')).toBeInTheDocument()
    expect(screen.getByText('Last checked: October 28th, 2026')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('shows the error state and calls onRetry', async () => {
    const onRetry = vi.fn()
    render(<ApiStatusView isLoading={false} health={null} errorMessage="Service unavailable" onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Service unavailable')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
