import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import LocationField from './LocationField'

const Harness = ({ initial = '', error }: { initial?: string; error?: string }) => {
  const [value, setValue] = useState(initial)
  return <LocationField value={value} onChange={setValue} error={error} />
}

const box = () => screen.getByRole('textbox', { name: 'Location (optional)' })

describe('LocationField, one location (spec M3-03 AC-8, M3-08 Q9 A)', () => {
  it('takes pasted coordinates or a map link, with the hint', async () => {
    render(<Harness />)

    await userEvent.type(box(), 'https://www.google.com/maps?q=34.9086,73.6508')

    expect(box()).toHaveValue('https://www.google.com/maps?q=34.9086,73.6508')
    expect(
      screen.getByText(
        'Paste a link or coordinates, or pick the spot on the map. Either way the same point is saved for the map on the destination page.',
      ),
    ).toBeInTheDocument()
  })

  it('picks the spot on the map: the map opens on the saved point and "Use this spot" fills the field', async () => {
    render(<Harness initial="34.9086, 73.6508" />)

    await userEvent.click(screen.getByRole('button', { name: 'Pick on map' }))
    const dialog = await screen.findByRole('dialog', { name: 'Pick the location' })
    expect(within(dialog).getByText('34.9086, 73.6508')).toBeInTheDocument()
    expect(await within(dialog).findByRole('region', { name: 'Map' })).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'OpenStreetMap' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
    )

    await userEvent.click(within(dialog).getByRole('button', { name: 'Use this spot' }))

    expect(screen.queryByRole('dialog', { name: 'Pick the location' })).not.toBeInTheDocument()
    expect(box()).toHaveValue('34.9086, 73.6508')
  })

  it('lets the keyboard reach the map and reads the pin out as it moves (spec M7-01 AC-6)', async () => {
    render(<Harness initial="34.9086, 73.6508" />)

    await userEvent.click(screen.getByRole('button', { name: 'Pick on map' }))
    const dialog = await screen.findByRole('dialog', { name: 'Pick the location' })
    const map = await within(dialog).findByRole('region', { name: 'Map' })

    expect(map).toHaveAttribute('tabindex', '0')
    expect(within(dialog).getByText(/^Pin at/)).toHaveAttribute('aria-live', 'polite')
  })

  it('starts the map over the north when nothing is set yet', async () => {
    render(<Harness />)

    await userEvent.click(screen.getByRole('button', { name: 'Pick on map' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Use this spot' }))

    expect(box()).toHaveValue('35.3000, 74.3000')
  })

  it('shows the message for text without a place', () => {
    render(<Harness initial="Naran bazaar" error="We could not find a place in this link." />)

    expect(box()).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('We could not find a place in this link.')).toBeInTheDocument()
  })
})
