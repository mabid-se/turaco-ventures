import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { RECEIPT_URL, receiptFile, receiptLinkHandler } from '@/test/handlers/expenses'
import { storageFailure, storageHandlers } from '@/test/handlers/photos'
import { apiFailure } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderHookWithQuery } from '@/test/render'

import { useReceiptUpload } from './use-receipt-upload'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>

function renderUpload({ link: linkAnswer, storage }: { link?: Answer; storage?: Answer } = {}) {
  const link = receiptLinkHandler(linkAnswer)
  const bucket = storageHandlers(storage)
  server.use(link.handler, ...bucket.handlers)
  const onChange = vi.fn()
  const view = renderHookWithQuery(() => useReceiptUpload(onChange))
  return { link, bucket, onChange, ...view }
}

const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>

describe('useReceiptUpload (spec M6-03 AC-7, AC-8)', () => {
  it('asks for the receipt link, uploads the photo and hands over its address', async () => {
    const { link, bucket, onChange, result } = renderUpload()

    act(() => result.current.pick(receiptFile()))

    expect(result.current.status).toBe('uploading')
    expect(result.current.file).toEqual({ name: 'IMG_20261210_1518.jpg', size: 812_000 })
    await waitFor(() => expect(result.current.status).toBe('added'))
    expect(onChange).toHaveBeenLastCalledWith(RECEIPT_URL)
    expect(result.current.url).toBe(RECEIPT_URL)
    expect(result.current.percent).toBe(100)
    expect(await bodyOf(link.requests)).toEqual({ contentType: 'image/jpeg', sizeBytes: 812_000 })
    expect(bucket.uploads).toEqual([{ contentType: 'image/jpeg', bytes: 812_000 }])
  })

  it('refuses another type or a bigger file without asking for a link', () => {
    const { link, result } = renderUpload()

    act(() => result.current.pick(receiptFile(812_000, 'image/heic')))

    expect(result.current.problem).toBe('Use a JPEG, PNG or WebP photo of up to 5 MB.')
    expect(result.current.status).toBe('none')
    expect(link.requests).toHaveLength(0)
  })

  it('marks a failed upload, then tries the same photo again', async () => {
    let failing = true
    const { onChange, result } = renderUpload({
      storage: () => (failing ? storageFailure() : storageHandlersOk()),
    })

    act(() => result.current.pick(receiptFile()))
    await waitFor(() => expect(result.current.status).toBe('failed'))
    expect(onChange).not.toHaveBeenCalledWith(RECEIPT_URL)

    failing = false
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.status).toBe('added'))
    expect(onChange).toHaveBeenLastCalledWith(RECEIPT_URL)
  })

  it('marks the upload failed when the storage is not set up (503)', async () => {
    const { result } = renderUpload({ link: () => apiFailure(503, 'Uploads are not set up yet') })

    act(() => result.current.pick(receiptFile()))

    await waitFor(() => expect(result.current.status).toBe('failed'))
  })

  it('cancels a running upload and never hands over its address', async () => {
    const { held, release } = holdAnswer()
    const { onChange, result } = renderUpload({
      link: async () => {
        await held
        return HttpResponse.json({ uploadUrl: 'https://x', fileUrl: RECEIPT_URL }, { status: 201 })
      },
    })

    act(() => result.current.pick(receiptFile()))
    act(() => result.current.cancel())
    release()

    expect(result.current.status).toBe('none')
    expect(result.current.file).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(result.current.status).toBe('none')
    expect(onChange).not.toHaveBeenCalledWith(RECEIPT_URL)
  })

  it('removes an added photo and clears its address', async () => {
    const { onChange, result } = renderUpload()

    act(() => result.current.pick(receiptFile()))
    await waitFor(() => expect(result.current.status).toBe('added'))
    act(() => result.current.remove())

    expect(result.current.status).toBe('none')
    expect(result.current.url).toBe('')
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  it('sends a signed-out person to sign in', async () => {
    const { result } = renderUpload({ link: () => apiFailure(401, 'Please sign in to continue') })

    act(() => result.current.pick(receiptFile()))

    await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/login\?next=/)))
  })
})

/** The bucket's normal answer, with the CORS headers the browser needs. */
const storageHandlersOk = () => new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })
