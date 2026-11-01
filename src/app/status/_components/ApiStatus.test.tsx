import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { healthDownHandler } from '@/test/handlers/health'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import { ApiStatus } from './ApiStatus'

describe('ApiStatus', () => {
  it('shows the loading state, then the healthy state with the formatted date', async () => {
    renderWithQuery(<ApiStatus />)

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Checking the API...')).toBeInTheDocument()

    expect(await screen.findByText('API: ok')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'API status' })).toBeInTheDocument()
    expect(screen.getByText('Database: up')).toBeInTheDocument()
    expect(screen.getByText('Last checked: October 28th, 2026')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    server.use(healthDownHandler)
    renderWithQuery(<ApiStatus />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Service unavailable')

    server.resetHandlers()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('API: ok')).toBeInTheDocument()
  })
})
