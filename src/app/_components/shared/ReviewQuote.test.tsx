import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { publicReview } from '@/test/handlers/reviews'

import ReviewQuote from './ReviewQuote'

describe('ReviewQuote (spec M5-09 AC-3, AC-8)', () => {
  it('shows the stars, the quoted text, initials, name and city, and the month', () => {
    render(<ReviewQuote review={publicReview()} />)

    expect(screen.getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument()
    expect(screen.getByText('"Our guide knew every stop and the hotel at Naran was spotless."')).toBeInTheDocument()
    expect(screen.getByText('AK')).toBeInTheDocument()
    expect(screen.getByText('Ayesha K., Lahore')).toBeInTheDocument()
    expect(screen.getByText('Travelled in October 2026')).toBeInTheDocument()
    expect(screen.queryByText('Travelled with us')).not.toBeInTheDocument()
  })

  it('shows the name alone without a city, and "Travelled with us"', () => {
    render(
      <ReviewQuote
        review={publicReview({
          author: { displayName: 'Imran Q.', city: null },
          travelMonth: null,
          travelledWithUs: true,
        })}
      />,
    )

    expect(screen.getByText('Imran Q.')).toBeInTheDocument()
    expect(screen.getByText('Travelled with us')).toBeInTheDocument()
    expect(screen.getByText('IQ')).toBeInTheDocument()
    expect(screen.queryByText(/Travelled in/)).not.toBeInTheDocument()
  })
})
