import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useReceiptUpload } from '@/hooks/use-receipt-upload'
import { RECEIPT_URL, receiptFile, receiptLinkHandler } from '@/test/handlers/expenses'
import { storageFailure, storageHandlers } from '@/test/handlers/photos'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ReceiptPhoto from './ReceiptPhoto'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>

const onChange = vi.fn()

/** The form's part: it owns the upload and hands it to the photo block. */
const Harness = ({ error }: { error?: string }) => {
  const upload = useReceiptUpload(onChange)
  return <ReceiptPhoto upload={upload} error={error} />
}

function showPhoto({ link, storage, error }: { link?: Answer; storage?: Answer; error?: string } = {}) {
  onChange.mockReset()
  server.use(receiptLinkHandler(link).handler, ...storageHandlers(storage).handlers)
  renderWithQuery(<Harness error={error} />)
}

const photo = () => within(screen.getByRole('group', { name: 'Receipt photo (optional)' }))

describe('ReceiptPhoto (spec M6-03 AC-7)', () => {
  it('offers the camera and the gallery, JPEG, PNG or WebP up to 5 MB', () => {
    showPhoto()

    expect(photo().getByLabelText('Take photo')).toHaveAttribute('capture', 'environment')
    expect(photo().getByLabelText('From gallery')).not.toHaveAttribute('capture')
    expect(photo().getByLabelText('From gallery')).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp')
    expect(photo().getByText('JPEG, PNG or WebP, up to 5 MB.')).toBeInTheDocument()
  })

  it('shows the upload with its name, size and percent, and Cancel upload', async () => {
    const { held, release } = holdAnswer()
    showPhoto({
      link: async () => {
        await held
        return HttpResponse.json({ uploadUrl: 'https://x', fileUrl: RECEIPT_URL }, { status: 201 })
      },
    })

    await userEvent.upload(photo().getByLabelText('Take photo'), receiptFile())

    expect(photo().getByText('Uploading the photo…')).toBeInTheDocument()
    expect(photo().getByText('IMG_20261210_1518.jpg · 812 KB')).toBeInTheDocument()
    expect(photo().getByRole('progressbar', { name: 'Uploading the photo' })).toHaveAttribute('value', '0')
    expect(photo().getByText('0%')).toBeInTheDocument()
    await userEvent.click(photo().getByRole('button', { name: 'Cancel upload' }))
    release()
    expect(photo().getByLabelText('Take photo')).toBeInTheDocument()
  })

  it('reads "Receipt added" with View receipt and a remove button', async () => {
    showPhoto()

    await userEvent.upload(photo().getByLabelText('From gallery'), receiptFile())

    expect(await photo().findByText('Receipt added')).toBeInTheDocument()
    expect(photo().getByText('IMG_20261210_1518.jpg · 812 KB')).toBeInTheDocument()
    expect(photo().getByRole('button', { name: 'View receipt' })).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(RECEIPT_URL)
    await userEvent.click(photo().getByRole('button', { name: 'Remove the receipt photo' }))
    expect(photo().getByLabelText('Take photo')).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  it('refuses another file type', async () => {
    showPhoto()

    await userEvent.upload(photo().getByLabelText('From gallery'), receiptFile(812_000, 'image/gif'), {
      applyAccept: false,
    })

    expect(photo().getByRole('alert')).toHaveTextContent('Use a JPEG, PNG or WebP photo of up to 5 MB.')
  })

  it('opens the added photo from the device, not from its private address (AC-9, spec M9-09 AC-5)', async () => {
    showPhoto()
    await userEvent.upload(photo().getByLabelText('From gallery'), receiptFile())

    await userEvent.click(await photo().findByRole('button', { name: 'View receipt' }))

    expect(await screen.findByRole('dialog', { name: 'Receipt photo' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Receipt photo' })).toHaveAttribute('src', expect.stringMatching(/^blob:/))
  })

  it("shows the API's photo error under the block", () => {
    showPhoto({ error: 'Upload the receipt photo first' })

    expect(photo().getByText('Upload the receipt photo first')).toBeInTheDocument()
  })
})

describe('ReceiptPhoto, a failed upload (spec M6-03 AC-8)', () => {
  it('says the expense can be saved without it, with Try again and Remove photo', async () => {
    let failing = true
    showPhoto({
      storage: () =>
        failing
          ? storageFailure()
          : new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } }),
    })

    await userEvent.upload(photo().getByLabelText('Take photo'), receiptFile())

    expect(await photo().findByRole('alert')).toHaveTextContent(
      'The photo did not upload. Check the signal and try again; the expense can be saved without it.',
    )
    failing = false
    await userEvent.click(photo().getByRole('button', { name: 'Try again' }))
    expect(await photo().findByText('Receipt added')).toBeInTheDocument()
  })

  it('removes the failed photo', async () => {
    showPhoto({ storage: storageFailure })

    await userEvent.upload(photo().getByLabelText('Take photo'), receiptFile())
    await userEvent.click(await photo().findByRole('button', { name: 'Remove photo' }))

    expect(await photo().findByLabelText('Take photo')).toBeInTheDocument()
    expect(photo().queryByRole('alert')).not.toBeInTheDocument()
  })
})
