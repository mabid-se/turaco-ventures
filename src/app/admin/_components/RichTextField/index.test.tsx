import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { Dialog, DialogContent, DialogTitle } from '@/app/_components/ui/dialog'
import { axeViolations } from '@/test/axe'
import { fileUrl, photoFile, presignHandler, storageHandlers } from '@/test/handlers/photos'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import RichTextField from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:photo', revokeObjectURL: vi.fn() }))
})

const Harness = ({ initial = '', error }: { initial?: string; error?: string }) => {
  const [value, setValue] = useState(initial)
  return (
    <>
      <RichTextField
        label="Description"
        required
        description="Shown on the destination page."
        maxLength={10000}
        photoKind="destination"
        value={value}
        onChange={setValue}
        error={error}
      />
      <output aria-label="Saved text">{value}</output>
    </>
  )
}

const show = (initial?: string, error?: string) => {
  renderWithQuery(<Harness initial={initial} error={error} />)
  return userEvent.setup()
}
const editor = () => screen.findByRole('textbox', { name: 'Description' })
const saved = () => screen.getByRole('status', { name: 'Saved text' })
/** A tool hands the focus back to the text one frame later; keys pressed before that go to the button. */
const focusBack = async () => {
  const box = await editor()
  await waitFor(() => expect(box).toHaveFocus())
}
const selectAll = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await editor())
  await user.keyboard('{Control>}a{/Control}')
}

// The editor is a large package: load it once, with room for a busy machine.
beforeAll(() => import('./Editor'), 30_000)

const TOOLS = [
  'Undo',
  'Redo',
  'Text style',
  'Bold',
  'Italic',
  'Underline',
  'Strikethrough',
  'Text color',
  'Highlight',
  'Align left',
  'Align center',
  'Align right',
  'Justify',
  'Bulleted list',
  'Numbered list',
  'Quote',
  'Divider',
  'Link',
  'Table',
  'Photo',
]

describe('RichTextField, the toolbar (spec M7-15 AC-1, AC-10)', () => {
  it('has every tool, each with a name and a tooltip', async () => {
    show()
    await editor()

    const toolbar = screen.getByRole('toolbar', { name: 'Description formatting' })
    for (const name of TOOLS) {
      expect(within(toolbar).getByRole('button', { name }), name).toHaveAttribute('title', name)
    }
  })

  it('shows the saved text formatted, and counts readable characters (AC-7)', async () => {
    show('<h2>Lakes</h2><p><strong>Big</strong> lakes</p>')

    const box = await editor()
    expect(within(box).getByRole('heading', { name: 'Lakes', level: 2 })).toBeInTheDocument()
    expect(screen.getByText('14 / 10,000')).toBeInTheDocument()
  })

  it('shows Bold as pressed when the cursor is in bold text', async () => {
    show('<p><strong>Big</strong> lakes</p>')
    await editor()

    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('makes text bold with the button and with Ctrl+B', async () => {
    const user = show('<p>Lakes</p>')
    await selectAll(user)

    await user.click(screen.getByRole('button', { name: 'Bold' }))
    expect(saved()).toHaveTextContent('<p><strong>Lakes</strong></p>')

    await focusBack()
    await user.keyboard('{Control>}i{/Control}')
    expect(saved()).toHaveTextContent('<p><strong><em>Lakes</em></strong></p>')
  })

  it('aligns a paragraph with the class the API keeps', async () => {
    const user = show('<p>Lakes</p>')
    await selectAll(user)

    await user.click(screen.getByRole('button', { name: 'Align center' }))

    expect(saved()).toHaveTextContent('<p class="text-center">Lakes</p>')
    expect(screen.getByRole('button', { name: 'Align center' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('RichTextField, text style inside a dialog (spec M7-15 AC-2)', () => {
  it('turns the line into a heading from the Text style menu', async () => {
    const user = userEvent.setup()
    const InDialog = () => {
      const [value, setValue] = useState('<p>Getting there</p>')
      return (
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Edit details</DialogTitle>
            <RichTextField
              label="Description"
              maxLength={10000}
              photoKind="destination"
              value={value}
              onChange={setValue}
            />
            <output aria-label="Saved text">{value}</output>
          </DialogContent>
        </Dialog>
      )
    }
    renderWithQuery(<InDialog />)
    await user.click(await editor())

    await user.click(screen.getByRole('button', { name: 'Text style' }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Heading' }))

    expect(saved()).toHaveTextContent('<h2>Getting there</h2>')
    expect(screen.getByRole('button', { name: 'Text style' })).toHaveTextContent('Heading')
  })

  it('opens every toolbar menu above the dialog, not behind it', async () => {
    const user = userEvent.setup()
    renderWithQuery(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Edit details</DialogTitle>
          <RichTextField label="Description" maxLength={10000} photoKind="destination" value="" onChange={vi.fn()} />
        </DialogContent>
      </Dialog>,
    )
    await editor()
    const layer = (element: HTMLElement) => Number(/\bz-(\d+)\b/.exec(element.className)?.[1] ?? 0)
    const dialogLayer = layer(screen.getByRole('dialog', { name: 'Edit details' }))

    for (const name of ['Text style', 'Text color', 'Highlight', 'Table']) {
      await user.click(screen.getByRole('button', { name }))
      expect(layer(await screen.findByRole('menu', { name })), name).toBeGreaterThan(dialogLayer)
      await user.keyboard('{Escape}')
    }
  })
})

describe('RichTextField, brand colors (spec M7-15 AC-3)', () => {
  it('offers only the brand text colors and highlights, by name', async () => {
    const user = show('<p>June</p>')
    await editor()

    await user.click(screen.getByRole('button', { name: 'Text color' }))
    const colors = await screen.findByRole('menu', { name: 'Text color' })
    expect(
      within(colors)
        .getAllByRole('menuitemradio')
        .map((item) => item.textContent),
    ).toEqual(['Default', 'Ocean', 'Pine', 'Chilli', 'Muted'])
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: 'Highlight' }))
    const highlights = await screen.findByRole('menu', { name: 'Highlight' })
    expect(
      within(highlights)
        .getAllByRole('menuitemradio')
        .map((item) => item.textContent),
    ).toEqual(['None', 'Amber', 'Pine', 'Ocean', 'Glacier'])
  })

  it('colors and highlights the selected text with the classes the API keeps', async () => {
    const user = show('<p>June</p>')
    await selectAll(user)

    await user.click(screen.getByRole('button', { name: 'Text color' }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Ocean' }))
    expect(saved()).toHaveTextContent('<p><span class="text-info">June</span></p>')

    await focusBack()
    await selectAll(user)
    await user.click(screen.getByRole('button', { name: 'Highlight' }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Amber' }))
    expect(saved().textContent).toContain('<mark class="bg-primary/30">')
  })
})

describe('RichTextField, tables (spec M7-15 AC-4)', () => {
  const table = async (user: ReturnType<typeof userEvent.setup>, item: string) => {
    await user.click(screen.getByRole('button', { name: 'Table' }))
    await user.click(await screen.findByRole('menuitem', { name: item }))
    await focusBack()
  }

  it('inserts a 3 by 3 table with a header row, adds a row and deletes the table', async () => {
    const user = show('<p>Distances</p>')
    await user.click(await editor())

    await table(user, 'Insert a table (3 by 3)')
    const box = await editor()
    expect(within(box).getAllByRole('row')).toHaveLength(3)
    expect(within(box).getAllByRole('columnheader')).toHaveLength(3)

    await table(user, 'Add a row below')
    expect(within(box).getAllByRole('row')).toHaveLength(4)

    await table(user, 'Delete the table')
    expect(within(box).queryByRole('table')).not.toBeInTheDocument()
  })

  it('turns off the row and column tools outside a table', async () => {
    const user = show('<p>Distances</p>')
    await user.click(await editor())

    await user.click(screen.getByRole('button', { name: 'Table' }))
    expect(await screen.findByRole('menuitem', { name: 'Add a row below' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('menuitem', { name: 'Insert a table (3 by 3)' })).not.toHaveAttribute('aria-disabled')
  })
})

describe('RichTextField, photos in the text (spec M7-15 AC-5)', () => {
  it('uploads a photo, asks for its description, and puts it in the text', async () => {
    const link = presignHandler()
    server.use(link.handler, ...storageHandlers().handlers)
    const user = show('<p>Naran</p>')
    await user.click(await editor())

    await user.upload(screen.getByLabelText('Choose a photo'), photoFile('naran-lake.jpg'))
    const describe = await screen.findByRole('dialog', { name: 'Describe this photo' })
    await user.type(within(describe).getByLabelText('Short description'), 'Saif-ul-Malook Lake')
    await user.click(within(describe).getByRole('button', { name: 'Add photo' }))

    await waitFor(() => expect(saved().textContent).toContain(`<img src="${fileUrl()}" alt="Saif-ul-Malook Lake">`))
    expect(link.bodies[0]).toMatchObject({ purpose: 'destination', contentType: 'image/jpeg' })
  })

  it('refuses a file of the wrong type with the M3-01 message', async () => {
    show()
    await editor()
    // The picker offers only photos; a browser can still hand over another file (drag and drop, "All files").
    const user = userEvent.setup({ applyAccept: false })

    await user.upload(screen.getByLabelText('Choose a photo'), photoFile('IMG_2041.heic', 10, 'image/heic'))

    expect(await screen.findByRole('alert')).toHaveTextContent('IMG_2041.heic: Only JPG, PNG or WebP')
    expect(screen.queryByRole('dialog', { name: 'Describe this photo' })).not.toBeInTheDocument()
  })

  it('refuses an eleventh photo', async () => {
    const photos = Array.from({ length: 10 }, (_, index) => `<img src="${fileUrl(`${index}.jpg`)}" alt="">`).join('')
    const user = show(photos)
    await editor()

    await user.upload(screen.getByLabelText('Choose a photo'), photoFile('one-more.jpg'))

    expect(await screen.findByRole('alert')).toHaveTextContent('one-more.jpg: Only 10 photos fit')
  })
})

describe('RichTextField, pasting (spec M7-15 AC-6)', () => {
  it('keeps headings, bold, lists and tables, and drops fonts, sizes and other colors', async () => {
    show('<p></p>')
    const box = await editor()

    const html =
      '<h1 style="font-family: Arial">Getting there</h1>' +
      '<p><span style="color: red; font-size: 20px">Red words</span> and <b>bold</b></p>' +
      '<ul><li>Warm layers</li></ul><table><tr><td>Lulusar</td><td>48 km</td></tr></table>'
    fireEvent.paste(box, {
      clipboardData: { getData: (type: string) => (type === 'text/html' ? html : ''), types: ['text/html'] },
    })

    await waitFor(() => expect(saved().textContent).toContain('<h2>Getting there</h2>'))
    const text = saved().textContent ?? ''
    expect(text).toContain('<strong>bold</strong>')
    expect(text).toContain('<li><p>Warm layers</p></li>')
    expect(text).toContain('48 km')
    expect(text).not.toMatch(/color: red|font-size|font-family/)
  })
})

describe('RichTextField, errors and accessibility (spec M7-15, M7-01)', () => {
  it('marks the editor invalid and shows the message', async () => {
    show('', 'Enter the description')

    expect(await editor()).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter the description')).toBeInTheDocument()
  })

  it('has no problems axe can find, with an error shown', async () => {
    show('<p>Lakes</p>', 'Enter the description')
    await editor()

    expect(await axeViolations(document.body)).toEqual([])
  })
})
