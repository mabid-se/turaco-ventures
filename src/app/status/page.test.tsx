import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithQuery } from '@/test/render'
import StatusPage, { metadata } from './page'

describe('/status page', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('API status')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('renders the container with live data', async () => {
    renderWithQuery(<StatusPage />)

    expect(screen.getByText('Checking the API...')).toBeInTheDocument()
    expect(await screen.findByText('API: ok')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'API status' })).toBeInTheDocument()
  })
})
