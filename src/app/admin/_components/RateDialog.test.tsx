import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { RateSave } from '@/hooks/use-rate-form'
import { ApiError } from '@/lib/api'
import type { RateBody } from '@/lib/rates'

import RateDialog from './RateDialog'

type Options = { showCost?: boolean; error?: unknown; rate?: Parameters<typeof RateDialog>[0]['rate'] }

const dialog = () => within(screen.getByRole('dialog', { name: 'Day rate for Toyota Prado' }))

/** The dialog as the vehicle page opens it; `send` answers at once, as a saved rate. */
function showDialog({ showCost = true, error = null, rate }: Options = {}) {
  const sent: RateBody[] = []
  const save: RateSave = {
    isPending: false,
    error,
    reset: vi.fn(),
    send: (body, onSaved) => {
      sent.push(body)
      onSaved()
    },
  }
  const onClose = vi.fn()
  render(
    <RateDialog
      open
      title="Day rate for Toyota Prado"
      line="6 passengers · Karim Prado Skardu (TVN-003)"
      unit="day"
      priceHint="In PKR. What the customer pays for the vehicle and driver for one day."
      showCost={showCost}
      rate={rate}
      save={save}
      onClose={onClose}
    />,
  )
  return { sent, onClose }
}

describe('RateDialog, shared by hotels and vehicles (spec M3-05 AC-7)', () => {
  it('asks the price per day, the cost price for the super admin, and closes the dates by default', () => {
    showDialog()

    expect(dialog().getByText('6 passengers · Karim Prado Skardu (TVN-003)')).toBeInTheDocument()
    expect(dialog().getByRole('textbox', { name: 'Price per day' })).toBeInTheDocument()
    expect(dialog().getByRole('textbox', { name: 'Cost price (optional)' })).toBeInTheDocument()
    expect(dialog().getByRole('button', { name: 'Valid from and to (optional)' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('never shows the cost price to other roles', () => {
    showDialog({ showCost: false })

    expect(dialog().queryByRole('textbox', { name: 'Cost price (optional)' })).not.toBeInTheDocument()
  })

  it('checks the price before sending, then sends the rate and closes', async () => {
    const { sent, onClose } = showDialog()

    await userEvent.click(dialog().getByRole('button', { name: 'Save rate' }))
    expect(await dialog().findByText('Enter the price per day')).toBeInTheDocument()
    expect(sent).toHaveLength(0)

    await userEvent.type(dialog().getByRole('textbox', { name: 'Price per day' }), '18000')
    await userEvent.type(dialog().getByRole('textbox', { name: 'Cost price (optional)' }), '14000')
    await userEvent.type(dialog().getByRole('textbox', { name: 'Season label (optional)' }), 'Winter')
    await userEvent.click(dialog().getByRole('button', { name: 'Save rate' }))

    expect(sent).toEqual([{ price: 18000, costPrice: 14000, validFrom: null, validTo: null, seasonLabel: 'Winter' }])
    expect(onClose).toHaveBeenCalled()
  })

  it('starts from a dated rate with its dates open', () => {
    showDialog({
      rate: {
        price: 22000,
        costPrice: 17000,
        validFrom: '2027-06-01',
        validTo: '2027-08-31',
        seasonLabel: 'Summer peak',
      },
    })

    expect(dialog().getByRole('textbox', { name: 'Price per day' })).toHaveValue('22000')
    expect(dialog().getByRole('button', { name: 'Valid from and to (optional)' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(dialog().getByRole('textbox', { name: 'Season label (optional)' })).toHaveValue('Summer peak')
  })

  it('shows the dates clash for a 409 and the API message for other failures', () => {
    const clash = new ApiError({ kind: 'http', status: 409, message: 'Rates overlap' })
    showDialog({ error: clash })

    expect(
      dialog().getByText('Another rate already covers these dates. Only one rate can have no dates.'),
    ).toBeInTheDocument()
  })

  it('shows the API message for any other failure', () => {
    const failed = new ApiError({ kind: 'http', status: 400, message: 'Enter a price of at least PKR 1' })
    showDialog({ error: failed })

    expect(dialog().getByText('Enter a price of at least PKR 1')).toBeInTheDocument()
  })
})
