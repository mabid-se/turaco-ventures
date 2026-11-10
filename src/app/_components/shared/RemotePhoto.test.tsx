import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import RemotePhoto from './RemotePhoto'

describe('RemotePhoto (spec M1-01 Decision 2)', () => {
  it('renders an allowed photo through next/image with its alt text', () => {
    render(
      <RemotePhoto src="https://turacoventures.vercel.app/images/web/trip-naran.jpg" alt="Babusar Top" sizes="50vw" />,
    )

    const image = screen.getByRole('img', { name: 'Babusar Top' })
    expect(image.getAttribute('src')).toContain(encodeURIComponent('https://turacoventures.vercel.app/'))
    expect(image).toHaveAttribute('loading', 'lazy')
  })

  it('shows the neutral block for null or an unknown host', () => {
    const { rerender } = render(<RemotePhoto src={null} alt="Babusar Top" sizes="50vw" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()

    rerender(<RemotePhoto src="https://cdn.example.com/naran.jpg" alt="Babusar Top" sizes="50vw" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
