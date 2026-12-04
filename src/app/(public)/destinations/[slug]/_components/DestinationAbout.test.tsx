import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'

import DestinationAbout from './DestinationAbout'

describe('DestinationAbout (spec M1-03 AC-6)', () => {
  it('splits the description at blank lines', () => {
    render(<DestinationAbout destination={naranDetail} />)

    const about = screen.getByRole('region', { name: 'About Naran & Kaghan Valley' })
    expect(within(about).getByText('About')).toBeInTheDocument()
    expect(
      within(about).getByText(/^Kaghan Valley follows the Kunhar River\.\s+Naran town sits in the middle\.$/),
    ).toBeInTheDocument()
    expect(within(about).getByText('Families come for the lakes.')).toBeInTheDocument()
  })

  it('shows a description written in the text editor formatted (spec M3-03 AC-7)', () => {
    const description = '## Getting there\n\n**Best for:** families\n\n- Saif-ul-Malook Lake\n- Lulusar Lake'
    render(<DestinationAbout destination={{ ...naranDetail, description }} />)

    const about = within(screen.getByRole('region', { name: 'About Naran & Kaghan Valley' }))
    expect(about.getByRole('heading', { level: 3, name: 'Getting there' })).toBeInTheDocument()
    expect(about.getByText('Best for:').tagName).toBe('STRONG')
    expect(about.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Saif-ul-Malook Lake',
      'Lulusar Lake',
    ])
  })

  it('lists attractions in the API order, with a photo when there is one', () => {
    render(<DestinationAbout destination={naranDetail} />)

    const attractions = screen.getByRole('region', { name: 'Attractions' })
    expect(within(attractions).getByText('What to see')).toBeInTheDocument()
    expect(
      within(attractions)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Saif-ul-Malook Lake', 'Babusar Top'])
    expect(within(attractions).getByText('The pass where Kaghan meets Gilgit-Baltistan.')).toBeInTheDocument()
    expect(within(attractions).getAllByRole('img')).toHaveLength(1)
  })

  it('lists the travel tips', () => {
    render(<DestinationAbout destination={naranDetail} />)

    const tips = screen.getByRole('region', { name: 'Travel tips' })
    expect(within(tips).getByText('Good to know')).toBeInTheDocument()
    expect(
      within(tips)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Carry cash; ATMs are rare.', 'Nights are cold even in July.'])
  })

  it('hides empty attractions and tips', () => {
    render(<DestinationAbout destination={{ ...naranDetail, attractions: [], travelTips: [] }} />)

    expect(screen.queryByRole('region', { name: 'Attractions' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Travel tips' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'About Naran & Kaghan Valley' })).toBeInTheDocument()
  })
})
