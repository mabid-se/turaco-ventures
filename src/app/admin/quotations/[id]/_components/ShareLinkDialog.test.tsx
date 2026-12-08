import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { quotationKey } from '@/hooks/use-quotations'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { NEW_SHARE_URL, SHARE_URL, shareLinkHandler } from '@/test/handlers/quotation-actions'
import { draftQuotation, QUOTATION_ID } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ShareLinkDialog from './ShareLinkDialog'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))
afterEach(() => toast.dismiss())

const SENT = draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' })
const SHARED = { ...SENT, shareUrl: SHARE_URL }

function showDialog({
  quotation = SENT,
  link = shareLinkHandler(),
}: { quotation?: QuotationDetail; link?: ReturnType<typeof shareLinkHandler> } = {}) {
  server.use(link.handler)
  const onOpenChange = vi.fn()
  const view = renderWithQuery(
    <>
      <ShareLinkDialog quotation={quotation} open onOpenChange={onOpenChange} />
      <Toaster />
    </>,
  )
  return { ...view, link, onOpenChange }
}

const dialog = () => screen.getByRole('dialog', { name: 'Share link' })
const inDialog = () => within(dialog())
const linkBox = () => inDialog().getByRole('textbox', { name: 'Link for Hamza Iqbal' })

describe('ShareLinkDialog, no link yet (spec M4-04 AC-4)', () => {
  it('says the quotation has no link and offers "Create link"', () => {
    showDialog()

    expect(dialog()).toHaveAccessibleDescription('QT-2026-0014 for Hamza Iqbal')
    expect(
      inDialog().getByText(
        'This quotation has no link yet. A link opens a page with its services, prices and terms; the customer needs no sign-in. Costs and staff notes are never shown.',
      ),
    ).toBeInTheDocument()
    expect(inDialog().getByText('The WhatsApp text adds the link once it exists.')).toBeInTheDocument()
    expect(inDialog().queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('creates the link once while the button is busy, then shows it', async () => {
    const held = holdAnswer()
    const { link, client } = showDialog({
      link: shareLinkHandler(async () => {
        await held.held
        return HttpResponse.json({ shareUrl: NEW_SHARE_URL }, { status: 201 })
      }),
    })
    client.setQueryData(quotationKey(QUOTATION_ID), SENT)

    await userEvent.click(inDialog().getByRole('button', { name: 'Create link' }))

    expect(inDialog().getByRole('button', { name: 'Creating' })).toBeDisabled()
    held.release()
    expect(await inDialog().findByRole('textbox', { name: 'Link for Hamza Iqbal' })).toHaveValue(NEW_SHARE_URL)
    expect(link.requests).toHaveLength(1)
    expect(client.getQueryData<QuotationDetail>(quotationKey(QUOTATION_ID))?.shareUrl).toBe(NEW_SHARE_URL)
  })
})

describe('ShareLinkDialog, a link exists (spec M4-04 AC-5)', () => {
  it('explains the link and shows it with Copy and "Make a new link"', () => {
    showDialog({ quotation: SHARED })

    expect(
      inDialog().getByText(
        'Anyone with this link sees the quotation\'s services, prices and terms, with no sign-in. It never shows costs, staff notes or who made it, and it keeps working after the validity date, then shows "Expired".',
      ),
    ).toBeInTheDocument()
    expect(linkBox()).toHaveValue(SHARE_URL)
    expect(linkBox()).toHaveAttribute('readonly')
    expect(inDialog().getByRole('button', { name: 'Make a new link' })).toBeInTheDocument()
  })

  it('copies the link and says so', async () => {
    const user = userEvent.setup()
    showDialog({ quotation: SHARED })

    await user.click(inDialog().getByRole('button', { name: 'Copy' }))

    expect(await screen.findByText('Link copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(SHARE_URL)
  })

  it('stays quiet when the clipboard refuses, leaving the link to copy by hand', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
    showDialog({ quotation: SHARED })

    await user.click(inDialog().getByRole('button', { name: 'Copy' }))

    expect(screen.queryByText('Link copied')).not.toBeInTheDocument()
    expect(linkBox()).toHaveValue(SHARE_URL)
  })
})

describe('ShareLinkDialog, make a new link (spec M4-04 AC-6)', () => {
  it('warns first and keeps the link on "Keep this link"', async () => {
    const { link } = showDialog({ quotation: SHARED })

    await userEvent.click(inDialog().getByRole('button', { name: 'Make a new link' }))

    expect(inDialog().getByRole('alert')).toHaveTextContent(
      'Make a new link?The old link stops working at once: anyone who opens it sees "Quote not found". Send the new link to Hamza Iqbal again.',
    )
    await userEvent.click(inDialog().getByRole('button', { name: 'Keep this link' }))

    expect(inDialog().queryByRole('alert')).not.toBeInTheDocument()
    expect(link.requests).toHaveLength(0)
  })

  it('makes the new link once, shows it and says the old one no longer works', async () => {
    const { link } = showDialog({ quotation: SHARED })

    await userEvent.click(inDialog().getByRole('button', { name: 'Make a new link' }))
    await userEvent.click(inDialog().getByRole('button', { name: 'Make a new link' }))

    expect(await screen.findByText('New link ready')).toBeInTheDocument()
    expect(screen.getByText('The old link no longer works. Send this one to Hamza Iqbal.')).toBeInTheDocument()
    await waitFor(() => expect(linkBox()).toHaveValue(NEW_SHARE_URL))
    expect(link.requests).toHaveLength(1)
  })
})

describe('ShareLinkDialog, failures (spec M4-04 AC-7, Error behavior)', () => {
  it('says the link could not be made and lets the same button try again', async () => {
    let failing = true
    const { link } = showDialog({
      link: shareLinkHandler(() =>
        failing
          ? HttpResponse.json({}, { status: 500 })
          : HttpResponse.json({ shareUrl: NEW_SHARE_URL }, { status: 201 }),
      ),
    })

    await userEvent.click(inDialog().getByRole('button', { name: 'Create link' }))

    expect(await inDialog().findByRole('alert')).toHaveTextContent(
      'We could not make the linkWe could not reach the server. Please try again in a minute.',
    )
    failing = false
    await userEvent.click(inDialog().getByRole('button', { name: 'Create link' }))
    expect(await inDialog().findByRole('textbox', { name: 'Link for Hamza Iqbal' })).toHaveValue(NEW_SHARE_URL)
    expect(link.requests).toHaveLength(2)
  })

  it('says the role cannot share links on a 403', async () => {
    showDialog({ link: shareLinkHandler(() => apiError(403, 'You do not have permission to do this')) })

    await userEvent.click(inDialog().getByRole('button', { name: 'Create link' }))

    expect(await inDialog().findByText('Your role cannot share links.')).toBeInTheDocument()
  })

  it('says the quotation was not found on a 404', async () => {
    showDialog({ link: shareLinkHandler(() => apiError(404, 'Quotation not found')) })

    await userEvent.click(inDialog().getByRole('button', { name: 'Create link' }))

    expect(await screen.findByText('Quotation not found')).toBeInTheDocument()
    expect(screen.getByText('It may be on a lead that is not yours, or the link is wrong.')).toBeInTheDocument()
  })
})
