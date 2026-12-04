import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import MarkdownText from './MarkdownText'

describe('MarkdownText, a description on a public page (spec M3-03 AC-7)', () => {
  it('shows old plain text as paragraphs', () => {
    render(<MarkdownText text={'Green meadows and lakes.\n\nBest for families.'} />)

    expect(screen.getAllByText(/./, { selector: 'p' }).map((p) => p.textContent)).toEqual([
      'Green meadows and lakes.',
      'Best for families.',
    ])
  })

  it('shows bold, italic and lists', () => {
    render(
      <MarkdownText
        text={'**Best for:** families, *students*\n\n- Saif-ul-Malook Lake\n- Babusar Top\n\n1. Day one'}
      />,
    )

    expect(screen.getByText('Best for:').tagName).toBe('STRONG')
    expect(screen.getByText('students').tagName).toBe('EM')
    expect(screen.getAllByRole('list')).toHaveLength(2)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Saif-ul-Malook Lake',
      'Babusar Top',
      'Day one',
    ])
  })

  it('puts headings one level below the page headings', () => {
    render(<MarkdownText text={'## Getting there\n\n### By road\n\nText'} />)

    expect(screen.getByRole('heading', { name: 'Getting there' }).tagName).toBe('H3')
    expect(screen.getByRole('heading', { name: 'By road' }).tagName).toBe('H4')
  })

  it('opens links in a new tab, and never renders raw HTML', () => {
    render(
      <MarkdownText text={'See [the map](https://www.openstreetmap.org).\n\n<script>alert(1)</script><b>hi</b>'} />,
    )

    const link = screen.getByRole('link', { name: 'the map' })
    expect(link).toHaveAttribute('href', 'https://www.openstreetmap.org')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.queryByText(/alert/)).not.toBeInTheDocument()
    expect(screen.queryByText('hi')).not.toBeInTheDocument()
  })
})
