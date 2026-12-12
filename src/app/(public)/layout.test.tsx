import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

// The header reads the signed-in user through TanStack Query (spec M2-01 AC-9); the app's root provider supplies it.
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
