import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ME_QUERY_KEY } from '@/hooks/use-me'
import type { components } from '@/lib/api/generated/schema'
import { customerUser, updateMeHandler } from '@/test/handlers/me'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import DetailsForm from './DetailsForm'

type Me = components['schemas']['MeResponseDto']

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const router = { replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useRouter).mockReturnValue(router as unknown as ReturnType<typeof useRouter>)
})

/** Amna with every field set (mockup m2-12). */
const amna: Me = {
  ...customerUser,
  phone: '+923001234567',
  secondPhone: null,
  city: 'Lahore',
  preferredContact: 'whatsapp',
  emergencyContact: { name: 'Ali Siddiqui', phone: '+923217654321' },
  dateOfBirth: '1994-03-14',
}

type Answer = Parameters<typeof updateMeHandler>[0]

function renderDetails({ user = amna, answer }: { user?: Me; answer?: Answer } = {}) {
  const update = updateMeHandler(answer, user)
  server.use(update.handler)
  const onSaved = vi.fn()
  const view = renderWithQuery(<DetailsForm user={user} onSaved={onSaved} />)
  return { update, onSaved, ...view }
}

const section = (name: string) => screen.getByRole('group', { name })
const contact = () => section('Contact')
const emergency = () => section('Emergency contact')
const save = () => screen.getByRole('button', { name: 'Save' })
const pickCity = async (city: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: 'City' }))
  await userEvent.click(
    within(await screen.findByRole('listbox', { name: 'City' })).getByRole('option', { name: city }),
  )
}

describe('DetailsForm (spec M2-07)', () => {
  it('shows the saved details in every field, with Save off and "No changes yet" (AC-3)', () => {
    renderDetails()

    expect(screen.getByRole('heading', { name: 'Your details' })).toBeInTheDocument()
    expect(within(contact()).getByRole('textbox', { name: 'Name' })).toHaveValue('Amna Siddiqui')
    expect(within(contact()).getByRole('textbox', { name: 'Phone' })).toHaveValue('300 1234567')
    expect(within(contact()).getByRole('textbox', { name: 'Second phone (optional)' })).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'WhatsApp' })).toBeChecked()
    expect(screen.getByRole('combobox', { name: 'City' })).toHaveTextContent('Lahore')
    expect(screen.getByRole('button', { name: 'Date of birth' })).toHaveTextContent('March 14th, 1994')
    expect(within(emergency()).getByRole('textbox', { name: 'Name' })).toHaveValue('Ali Siddiqui')
    expect(within(emergency()).getByRole('textbox', { name: 'Phone' })).toHaveValue('321 7654321')
    expect(save()).toBeDisabled()
    expect(screen.getByText('No changes yet')).toBeInTheDocument()
  })

  it('shows a city outside the list as "Other city" with the name filled in (AC-3)', () => {
    renderDetails({ user: { ...amna, city: 'Sialkot' } })

    expect(screen.getByRole('combobox', { name: 'City' })).toHaveTextContent('Other city')
    expect(screen.getByRole('textbox', { name: 'Which city?' })).toHaveValue('Sialkot')
  })

  it('turns Save on with "You have unsaved changes" after a change (AC-3)', async () => {
    renderDetails()

    await userEvent.type(within(contact()).getByRole('textbox', { name: 'Name' }), ' Khan')

    expect(save()).toBeEnabled()
    expect(screen.getByText('You have unsaved changes')).toBeInTheDocument()
  })

  it('sends only the changed field once, shows "Saving", then "Details saved" and the saved user (AC-4)', async () => {
    const answer = holdAnswer()
    const { update, onSaved, client } = renderDetails({
      answer: async (body) => {
        await answer.held
        return HttpResponse.json({ ...amna, ...body })
      },
    })

    await pickCity('Karachi')
    await userEvent.dblClick(save())

    expect(await screen.findByRole('button', { name: 'Saving' })).toBeDisabled()
    answer.release()
    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    expect(update.bodies).toEqual([{ city: 'Karachi' }])
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ city: 'Karachi' }))
    expect(client.getQueryData(ME_QUERY_KEY)).toMatchObject({ city: 'Karachi' })
    expect(router.refresh).toHaveBeenCalled()
    expect(save()).toBeDisabled()
    expect(screen.getByText('No changes yet')).toBeInTheDocument()
  })

  it('hides "Details saved" when something changes again (AC-4)', async () => {
    renderDetails()

    await pickCity('Karachi')
    await userEvent.click(save())
    await screen.findByText('Details saved')
    await userEvent.click(screen.getByRole('radio', { name: 'Call' }))

    expect(screen.queryByText('Details saved')).not.toBeInTheDocument()
    expect(screen.getByText('You have unsaved changes')).toBeInTheDocument()
  })

  it('removes the phone with "Remove phone", shows the hint and sends null (AC-5)', async () => {
    const { update } = renderDetails()

    await userEvent.click(screen.getByRole('button', { name: 'Remove phone' }))

    expect(within(contact()).getByRole('textbox', { name: 'Phone' })).toHaveValue('')
    expect(screen.getByText('No phone yet. Add one so we can reach you on WhatsApp.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove phone' })).not.toBeInTheDocument()
    await userEvent.click(save())
    await screen.findByText('Details saved')
    expect(update.bodies).toEqual([{ phoneNumber: null }])
  })

  it('clears the date of birth and an emptied emergency contact with null (AC-5)', async () => {
    const { update } = renderDetails()

    await userEvent.click(screen.getByRole('button', { name: 'Clear date of birth' }))
    await userEvent.clear(within(emergency()).getByRole('textbox', { name: 'Name' }))
    await userEvent.clear(within(emergency()).getByRole('textbox', { name: 'Phone' }))
    await userEvent.click(save())

    await screen.findByText('Details saved')
    expect(update.bodies).toEqual([{ dateOfBirth: null, emergencyContact: null }])
  })

  it('shows the inline errors and sends nothing (AC-6)', async () => {
    const { update } = renderDetails()

    await userEvent.clear(within(contact()).getByRole('textbox', { name: 'Name' }))
    await userEvent.type(within(contact()).getByRole('textbox', { name: 'Second phone (optional)' }), '12')
    await userEvent.clear(within(emergency()).getByRole('textbox', { name: 'Phone' }))
    await userEvent.click(save())

    expect(within(contact()).getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription('Enter your name')
    expect(within(contact()).getByRole('textbox', { name: 'Second phone (optional)' })).toHaveAccessibleDescription(
      /Enter a phone number like 300 1234567/,
    )
    expect(within(emergency()).getByRole('textbox', { name: 'Phone' })).toHaveAccessibleDescription(
      'Enter both a name and a phone, or leave both empty',
    )
    expect(update.bodies).toEqual([])
  })

  it('shows a 400 from the API under the field it names (AC-6)', async () => {
    renderDetails({
      answer: () =>
        apiError(400, 'Validation failed', [{ field: 'secondPhoneNumber', message: 'Phone number is too short' }]),
    })

    await userEvent.type(within(contact()).getByRole('textbox', { name: 'Second phone (optional)' }), '300 123')
    await userEvent.click(save())

    await waitFor(() =>
      expect(within(contact()).getByRole('textbox', { name: 'Second phone (optional)' })).toHaveAccessibleDescription(
        /Phone number is too short/,
      ),
    )
  })

  it('keeps the values and shows the failure when saving fails (AC-11)', async () => {
    renderDetails({
      answer: () => HttpResponse.json({ statusCode: 500, message: 'Oops', errors: [] }, { status: 500 }),
    })

    await pickCity('Karachi')
    await userEvent.click(save())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not save your details. Check your connection and try again.',
    )
    expect(screen.getByRole('combobox', { name: 'City' })).toHaveTextContent('Karachi')
    expect(save()).toBeEnabled()
  })

  it('sends a signed-out person to sign in, back to the profile (AC-11)', async () => {
    renderDetails({ answer: () => apiError(401, 'Please sign in to continue') })

    await pickCity('Karachi')
    await userEvent.click(save())

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login?next=%2Faccount%2Fprofile'))
  })

  it('fades the saved message in, and not with reduced motion (AC-11)', async () => {
    renderDetails()

    await pickCity('Karachi')
    await userEvent.click(save())

    expect(await screen.findByRole('status')).toHaveClass(
      'transition-opacity',
      'starting:opacity-0',
      'motion-reduce:transition-none',
    )
  })
})
