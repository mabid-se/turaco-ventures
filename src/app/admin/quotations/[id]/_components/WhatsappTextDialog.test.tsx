import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { NEW_SHARE_URL, whatsappText, whatsappTextHandler } from '@/test/handlers/quotation-actions'
import { draftQuotation } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import WhatsappTextDialog from './WhatsappTextDialog'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))
afterEach(() => toast.dismiss())

const QUOTATION = draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' })

function showDialog(text = whatsappTextHandler()) {
  server.use(text.handler)
  const tree = (open: boolean) => (
    <>
      <WhatsappTextDialog quotation={QUOTATION} open={open} onOpenChange={() => {}} />
      <Toaster />
    </>
  )
  const view = renderWithQuery(tree(true))
  const reopen = async () => {
    view.rerender(tree(false))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    view.rerender(tree(true))
  }
  return { text, reopen }
}

const dialog = () => screen.getByRole('dialog', { name: 'WhatsApp text' })
const inDialog = () => within(dialog())
const englishBox = () => inDialog().findByRole('textbox', { name: 'English text' })
const urduTab = () => inDialog().getByRole('tab', { name: 'اردو Urdu' })
const langsOf = (requests: Request[]) => requests.map((request) => new URL(request.url).searchParams.get('lang'))

describe('WhatsappTextDialog, the texts (spec M4-05 AC-2, AC-3)', () => {
  it('opens on the English text, for the lead and their phone', async () => {
    const { text } = showDialog()

    expect(dialog()).toHaveAccessibleDescription('For Hamza Iqbal, +92 301 4567890. Opens WhatsApp with this text.')
    expect(inDialog().getByRole('tab', { name: 'English' })).toHaveAttribute('aria-selected', 'true')
    expect(await englishBox()).toHaveValue(whatsappText('en'))
    expect(langsOf(text.requests)).toEqual(['en'])
  })

  it('loads the Urdu text once, right to left, and asks for nothing more when switching back and forth', async () => {
    const { text } = showDialog()
    await englishBox()

    await userEvent.click(urduTab())
    const urdu = await inDialog().findByRole('textbox', { name: 'Urdu text' })
    expect(urdu).toHaveValue(whatsappText('ur'))
    expect(urdu).toHaveAttribute('dir', 'rtl')
    expect(urdu).toHaveAttribute('lang', 'ur')
    await userEvent.click(inDialog().getByRole('tab', { name: 'English' }))
    await userEvent.click(urduTab())

    expect(langsOf(text.requests)).toEqual(['en', 'ur'])
  })

  it('moves between the tabs with the arrow keys', async () => {
    showDialog()
    await englishBox()

    inDialog().getByRole('tab', { name: 'English' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(urduTab()).toHaveAttribute('aria-selected', 'true')
    expect(urduTab()).toHaveFocus()
  })

  it('shows the loading state until the text arrives', () => {
    showDialog()

    expect(inDialog().getByRole('status', { name: 'Loading the text' })).toHaveAttribute('aria-busy', 'true')
    expect(inDialog().getByRole('button', { name: 'Copy text' })).toBeDisabled()
  })
})

describe('WhatsappTextDialog, edit, copy and send (spec M4-05 AC-4, AC-5, AC-6)', () => {
  it('keeps an edit on its tab while open, with the hint, and loads the text afresh after reopening', async () => {
    const { reopen } = showDialog()
    const box = await englishBox()

    await userEvent.type(box, ' Thanks!')
    await userEvent.click(urduTab())
    await userEvent.click(inDialog().getByRole('tab', { name: 'English' }))

    expect(await englishBox()).toHaveValue(`${whatsappText('en')} Thanks!`)
    expect(
      inDialog().getByText(
        'Change it here before you copy it; the change is not saved. The link line shows only when the quotation has a link.',
      ),
    ).toBeInTheDocument()
    await reopen()
    expect(await englishBox()).toHaveValue(whatsappText('en'))
  })

  it('copies the text as edited and says so', async () => {
    const user = userEvent.setup()
    showDialog()
    await user.type(await englishBox(), '!')

    await user.click(inDialog().getByRole('button', { name: 'Copy text' }))

    expect(await screen.findByText('WhatsApp text copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(`${whatsappText('en')}!`)
  })

  it('stays quiet when the clipboard refuses', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
    showDialog()
    await englishBox()

    await user.click(inDialog().getByRole('button', { name: 'Copy text' }))

    expect(screen.queryByText('WhatsApp text copied')).not.toBeInTheDocument()
  })

  it("opens WhatsApp in a new tab to the lead's phone with the shown text", async () => {
    showDialog()
    await userEvent.click(urduTab())
    await userEvent.type(await inDialog().findByRole('textbox', { name: 'Urdu text' }), '۔')

    const open = inDialog().getByRole('link', { name: 'Open in WhatsApp' })

    expect(open).toHaveAttribute(
      'href',
      `https://wa.me/923014567890?text=${encodeURIComponent(`${whatsappText('ur')}۔`)}`,
    )
    expect(open).toHaveAttribute('target', '_blank')
  })
})

describe('WhatsappTextDialog, failures and a new link (spec M4-05 AC-7, AC-8, Error behavior)', () => {
  it('says the text could not load, keeps the buttons off and tries again', async () => {
    let failing = true
    const { text } = showDialog(
      whatsappTextHandler(() =>
        failing ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json({ lang: 'en', text: whatsappText('en') }),
      ),
    )

    expect(await inDialog().findByRole('alert')).toHaveTextContent(
      'We could not load the textWe could not reach the server. Please try again in a minute.',
    )
    expect(inDialog().getByRole('button', { name: 'Copy text' })).toBeDisabled()
    expect(inDialog().queryByRole('link', { name: 'Open in WhatsApp' })).not.toBeInTheDocument()
    failing = false
    await userEvent.click(inDialog().getByRole('button', { name: 'Try again' }))

    expect(await englishBox()).toHaveValue(whatsappText('en'))
    expect(text.requests).toHaveLength(2)
  })

  it('says the quotation was not found on a 404', async () => {
    showDialog(whatsappTextHandler(() => apiError(404, 'Quotation not found')))

    expect(await inDialog().findByRole('alert')).toHaveTextContent(
      'Quotation not foundIt may be on a lead that is not yours, or the link is wrong.',
    )
  })

  it('holds the new link the next time it opens', async () => {
    let shareUrl: string | null = null
    const { reopen } = showDialog(
      whatsappTextHandler(() => HttpResponse.json({ lang: 'en', text: whatsappText('en', shareUrl) })),
    )
    expect(await englishBox()).toHaveValue(whatsappText('en'))

    shareUrl = NEW_SHARE_URL
    await reopen()

    expect(await englishBox()).toHaveValue(whatsappText('en', NEW_SHARE_URL))
  })
})
