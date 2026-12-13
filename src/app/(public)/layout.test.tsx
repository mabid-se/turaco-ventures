import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

// The header reads the signed-in user through TanStack Query (spec M2-01 AC-9); the app's root provider supplies it.
import { axeViolations } from '@/test/axe'
import { renderWithQuery } from '@/test/render'
import PublicLayout from './layout'

describe('Public layout', () => {
  it('renders skip link first, then header, main#main, footer and the WhatsApp link', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveAttribute('href', '#main')
    await userEvent.tab()
    expect(skip).toHaveFocus()

    const main = screen.getByRole('main')
    expect(main).toHaveAttribute('id', 'main')
    expect(main).toContainElement(screen.getByRole('heading', { name: 'Page' }))

    const whatsApp = screen.getByRole('link', { name: 'Chat with us on WhatsApp, +92 305 3554532' })
    expect(whatsApp).toHaveAttribute('href', 'https://wa.me/923053554532')

    const order = [skip, screen.getByRole('banner'), main, screen.getByRole('contentinfo'), whatsApp]
    for (const [index, element] of order.slice(1).entries()) {
      expect(order[index]?.compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    }
  })

  it('puts the privacy choice right after the skip link, before the header (spec M7-10 AC-8)', async () => {
    document.cookie = 'turaco_region=1; Path=/'
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    const choice = screen.getByRole('region', { name: 'Privacy choice' })
    await userEvent.tab()
    await userEvent.tab()
    expect(within(choice).getByRole('link', { name: 'Privacy' })).toHaveFocus()
    expect(choice.compareDocumentPosition(screen.getByRole('banner'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    document.cookie = 'turaco_region=; Max-Age=0; Path=/'
  })

  // Spec M1-02 Decision 1: form failures show a Sonner toast, so every public page has the toast area.
  it('has the notifications area for toasts', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    expect(screen.getByRole('region', { name: /Notifications/ })).toBeInTheDocument()
  })
})

describe('Public layout quote dialog (spec M4-07 AC-8)', () => {
  it('opens the quote dialog from the header button', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))
    const user = userEvent.setup()

    await user.click(within(screen.getByRole('banner')).getAllByRole('link', { name: 'Request a quote' })[0]!)

    const dialog = await screen.findByRole('dialog', { name: 'Request a quote' })
    expect(dialog).toHaveAccessibleDescription('Four short steps, no account.')
    // The form's code loads when the dialog opens (spec M7-02 AC-6).
    expect(await within(dialog).findByRole('combobox', { name: 'Which trip' }, { timeout: 5000 })).toHaveTextContent(
      'Choose a trip',
    )
  })
})

describe('Public layout accessibility (spec M7-01 AC-3, AC-4, AC-11)', () => {
  it('lets the skip link hand focus to the main content', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
  })

  it('names each navigation differently and has no problems axe can find', async () => {
    const { container } = renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    const names = screen.getAllByRole('navigation').map((nav) => nav.getAttribute('aria-label') ?? nav.textContent)
    expect(new Set(names).size).toBe(names.length)
    expect(await axeViolations(container, { page: true })).toEqual([])
  })
})

describe('Public layout landmarks (spec M7-01 AC-4)', () => {
  it('keeps the floating WhatsApp button inside a named landmark', async () => {
    renderWithQuery(await PublicLayout({ children: <h1>Page</h1> }))

    const chat = screen.getByRole('complementary', { name: 'WhatsApp chat' })
    expect(within(chat).getByRole('link', { name: /Chat with us on WhatsApp/ })).toBeInTheDocument()
  })
})
