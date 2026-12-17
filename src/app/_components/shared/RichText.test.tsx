import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import RichText from './RichText'

const SAVED =
  '<h2>Getting there</h2><p>About <strong>6 hours</strong> by road. Opens in <span class="text-info">June</span>, ' +
  'closes in <mark class="bg-primary/30">late October</mark>.</p><p class="text-center"><em>Book early.</em></p>' +
  '<blockquote><p>Start early.</p></blockquote><h3>Distances</h3>' +
  '<table><tbody><tr><th>Place</th><th>From Naran</th></tr><tr><td>Lulusar Lake</td><td>48 km</td></tr></tbody></table>' +
  '<img src="https://photos.example/lake.jpg" alt="Saif-ul-Malook Lake"><hr>' +
  '<p><a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">the map</a></p>'

describe('RichText, a saved description on a page (spec M7-15 AC-8, AC-9)', () => {
  it('shows the saved formatting: headings, bold, colors, alignment, quote, table, photo and divider', () => {
    render(<RichText html={SAVED} />)

    expect(screen.getByRole('heading', { name: 'Getting there', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Distances', level: 3 })).toBeInTheDocument()
    expect(screen.getByText('6 hours').tagName).toBe('STRONG')
    expect(screen.getByText('June')).toHaveClass('text-info')
    expect(screen.getByText('late October')).toHaveClass('bg-primary/30')
    expect(screen.getByText('Book early.', { selector: 'p.text-center > em' })).toBeInTheDocument()
    expect(screen.getByText('Start early.', { selector: 'blockquote > p' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '48 km' })).toBeInTheDocument()
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })

  it('lets a table scroll sideways and lazy loads photos', () => {
    render(<RichText html={SAVED} />)

    expect(screen.getByText('48 km', { selector: '.rich-table > table td' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Saif-ul-Malook Lake' })).toHaveAttribute('loading', 'lazy')
  })

  it('opens links in a new tab', () => {
    render(<RichText html={SAVED} />)

    const link = screen.getByRole('link', { name: 'the map' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows old plain text as paragraphs, and never runs markup typed in it', () => {
    render(<RichText html={'Green meadows and lakes.\n\n<b>Best</b> for families.'} />)

    expect(screen.getAllByText(/./, { selector: 'p' }).map((p) => p.textContent)).toEqual([
      'Green meadows and lakes.',
      '<b>Best</b> for families.',
    ])
  })
})
