import { Toaster } from '@/app/_components/ui/sonner'
import {
  contactCreatedHandler,
  contactFieldErrorsHandler,
  contactNetworkErrorHandler,
  contactRateLimitedHandler,
  contactUrl,
} from '@/test/handlers/contact'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { stubTurnstile } from '@/test/turnstile'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ContactForm from './ContactForm'

const SITE_KEY = '1x00000000000000000000AA'

type Props = { siteKey?: string; isProduction?: boolean }

const renderForm = ({ siteKey, isProduction = false }: Props = {}) =>
  renderWithQuery(
    <>
      <ContactForm siteKey={siteKey} isProduction={isProduction} />
      <Toaster />
    </>,
  )

const fillRequired = async () => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ayesha Khan')
  await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), '300 1234567')
}

const send = () => userEvent.click(screen.getByRole('button', { name: 'Send message' }))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('ContactForm fields (spec M1-02 AC-4)', () => {
  it('labels every field', () => {
    renderForm()

    const form = screen.getByRole('form', { name: 'Send us a message' })
    for (const name of ['Your name', 'Phone', 'Email (optional)', 'Your city (optional)', 'Message (optional)']) {
      expect(within(form).getByRole('textbox', { name })).toBeInTheDocument()
    }
    expect(within(form).getByRole('combobox', { name: 'Country code' })).toHaveTextContent('Pakistan +92')
    expect(within(form).getByRole('group', { name: 'How should we contact you?' })).toBeInTheDocument()
    expect(within(form).getByRole('radio', { name: 'WhatsApp' })).toBeChecked()
    expect(within(form).getByRole('textbox', { name: 'Message (optional)' })).toHaveAttribute(
      'placeholder',
      'Your question, travel dates or group size',
    )
    expect(within(form).getByText('No account needed.')).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: 'Send message' })).toBeInTheDocument()
  })

  it('never asks for a profession (spec M9-11 AC-7)', () => {
    renderForm()

    expect(screen.queryByLabelText(/profession/i)).not.toBeInTheDocument()
  })

  it('offers every country in the code list, with no second code box (spec M3-09 AC-3)', async () => {
    renderForm()

    await userEvent.click(screen.getByRole('combobox', { name: 'Country code' }))

    expect(screen.getByRole('option', { name: 'Germany +49' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Other countries' })).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Country code' })).not.toBeInTheDocument()
  })
})

describe('ContactForm validation (spec M1-02 AC-5)', () => {
  it('shows the alert, marks the fields, focuses the first bad field and sends nothing', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'Email (optional)' }), 'ayesha@')
    await send()

    expect(await screen.findByRole('alert')).toHaveTextContent('Please check the marked fields.')
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter a phone number, for example 300 1234567')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email, for example name@example.com')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveFocus()
    expect(onBody).not.toHaveBeenCalled()
  })
})

describe('ContactForm sending (spec M1-02 AC-6, AC-7)', () => {
  it('sends the trimmed body with only filled optional fields', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'Your name' }), '  Ayesha Khan ')
    await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), ' 300 1234567')
    await userEvent.type(screen.getByRole('textbox', { name: 'Your city (optional)' }), 'Lahore')
    await userEvent.click(screen.getByRole('radio', { name: 'Call' }))
    await send()

    await waitFor(() => expect(onBody).toHaveBeenCalledTimes(1))
    expect(onBody).toHaveBeenCalledWith({
      turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
      website: '',
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'call',
      city: 'Lahore',
    })
  })

  it('sends Germany as +49 with the number (spec M3-09 AC-4)', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'Your name' }), 'Lena Fischer')
    await userEvent.click(screen.getByRole('combobox', { name: 'Country code' }))
    await userEvent.paste('germ')
    await userEvent.click(screen.getByRole('option', { name: 'Germany +49' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), '1512 3456789')
    await send()

    await waitFor(() => expect(onBody).toHaveBeenCalledTimes(1))
    expect(onBody).toHaveBeenCalledWith(expect.objectContaining({ countryCode: '+49', phoneNumber: '1512 3456789' }))
  })

  it('shows Sending… and sends once on a double press', async () => {
    let requests = 0
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(
      http.post(contactUrl, async () => {
        requests += 1
        await gate
        return HttpResponse.json({ data: { leadId: 'lead-1', requestType: 'general' } }, { status: 201 })
      }),
    )
    renderForm()
    await fillRequired()

    await send()
    const sending = await screen.findByRole('button', { name: 'Sending…' })
    expect(sending).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(sending)
    fireEvent.submit(screen.getByRole('form', { name: 'Send us a message' }))
    release()

    expect(await screen.findByRole('heading', { name: 'Thank you, we have your message' })).toBeInTheDocument()
    expect(requests).toBe(1)
  })

  it('replaces the form with the thank-you message, then Send another message clears it', async () => {
    renderForm()
    await fillRequired()
    await send()

    const heading = await screen.findByRole('heading', { name: 'Thank you, we have your message' })
    expect(heading).toHaveFocus()
    expect(screen.getByText('We will reply on WhatsApp at +92 300 1234567.')).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Send us a message' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Send another message' }))

    expect(screen.getByRole('heading', { name: 'Send us a message' })).toHaveFocus()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('')
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'WhatsApp' })).toBeChecked()
  })
})

describe('ContactForm failures (spec M1-02 AC-8)', () => {
  it('maps 400 field errors to the fields', async () => {
    server.use(
      contactFieldErrorsHandler([
        { field: 'phoneNumber', message: 'phoneNumber must be a valid phone number' },
        { field: 'email', message: 'email must be an email' },
      ]),
    )
    renderForm()
    await fillRequired()
    await send()

    expect(await screen.findByText('phoneNumber must be a valid phone number')).toBeInTheDocument()
    expect(screen.getByText('email must be an email')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveFocus()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
  })

  it('shows the 429 alert with WhatsApp', async () => {
    server.use(contactRateLimitedHandler)
    renderForm()
    await fillRequired()
    await send()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'You have sent several messages in the last hour. Please try again later, or send your message on WhatsApp.',
    )
    expect(within(alert).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('300 1234567')
  })

  it('prints nothing in the console when sending fails (spec M9-08 AC-9)', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const print = vi.spyOn(console, 'error')
    server.use(contactNetworkErrorHandler)
    renderForm()
    await fillRequired()
    await send()

    expect(await screen.findByText('We could not send your message')).toBeInTheDocument()
    expect(print).not.toHaveBeenCalled()
  })

  it('shows the failure toast on a network error and keeps the values', async () => {
    server.use(contactNetworkErrorHandler)
    renderForm()
    await fillRequired()
    await send()

    expect(await screen.findByText('We could not send your message')).toBeInTheDocument()
    expect(
      screen.getByText('Your message is still on the page. Try again, or send it on WhatsApp.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
    expect(screen.getByRole('button', { name: 'Send message' })).toBeInTheDocument()
  })
})

describe('ContactForm spam protection (spec M1-02 AC-9)', () => {
  it('keeps Send disabled until the widget gives a token, and sends that token', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    const turnstile = stubTurnstile()
    renderForm({ siteKey: SITE_KEY })
    await fillRequired()

    expect(screen.getByRole('button', { name: 'Send message' })).toHaveAttribute('aria-disabled', 'true')
    await send()
    expect(await screen.findByText('Complete the security check')).toBeInTheDocument()
    expect(onBody).not.toHaveBeenCalled()

    turnstile.solve('token-a')
    expect(screen.getByRole('button', { name: 'Send message' })).not.toHaveAttribute('aria-disabled', 'true')
    await send()

    await waitFor(() => expect(onBody).toHaveBeenCalledWith(expect.objectContaining({ turnstileToken: 'token-a' })))
  })

  it('resets the widget after a failure and says when the check failed', async () => {
    server.use(contactFieldErrorsHandler([{ field: 'turnstileToken', message: 'Turnstile verification failed' }]))
    const turnstile = stubTurnstile()
    renderForm({ siteKey: SITE_KEY })
    await fillRequired()
    turnstile.solve('token-a')
    await send()

    expect(await screen.findByText('The security check failed. Please try again.')).toBeInTheDocument()
    expect(turnstile.api.reset).toHaveBeenCalledWith('widget-1')
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ayesha Khan')
  })

  it('keeps the honeypot out of reach and sends its value', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm()

    const honeypot = screen.getByLabelText('Leave this empty')
    expect(honeypot).not.toBeVisible()
    expect(honeypot).toHaveAttribute('tabindex', '-1')
    expect(honeypot).toHaveAttribute('autocomplete', 'off')
    expect(screen.queryByRole('textbox', { name: 'Leave this empty' })).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Leave this empty', hidden: true })).toBe(honeypot)

    fireEvent.change(honeypot, { target: { value: 'https://spam.example' } })
    await fillRequired()
    await send()

    await waitFor(() =>
      expect(onBody).toHaveBeenCalledWith(expect.objectContaining({ website: 'https://spam.example' })),
    )
  })

  it('sends the dummy token without a site key outside production', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm()

    expect(screen.getByText('Security check skipped (no site key)')).toBeInTheDocument()
    await fillRequired()
    await send()

    await waitFor(() =>
      expect(onBody).toHaveBeenCalledWith(expect.objectContaining({ turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX' })),
    )
  })

  it('shows the form as unavailable without a site key in production', async () => {
    const onBody = vi.fn()
    server.use(contactCreatedHandler(onBody))
    renderForm({ isProduction: true })

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('The form is not available right now. Send us your message on WhatsApp.')
    expect(within(alert).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled()
    await fillRequired()
    fireEvent.submit(screen.getByRole('form', { name: 'Send us a message' }))

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(onBody).not.toHaveBeenCalled()
  })
})
