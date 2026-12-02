import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fileUrl, photoFile, presignHandler, storageFailure, storageHandlers } from '@/test/handlers/photos'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderHookWithQuery } from '@/test/render'

import { usePhotoUploads } from './use-photo-uploads'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>

function renderUploads({ presign, storage }: { presign?: Answer; storage?: Answer } = {}) {
  const link = presignHandler(presign)
  const bucket = storageHandlers(storage)
  server.use(link.handler, ...bucket.handlers)
  const onUploaded = vi.fn()
  const view = renderHookWithQuery(() => usePhotoUploads('destination', onUploaded))
  return { link, bucket, onUploaded, ...view }
}

describe('usePhotoUploads', () => {
  it('asks for a link, uploads the file to storage and hands over its address (AC-2)', async () => {
    const { link, bucket, onUploaded, result } = renderUploads()

    act(() => result.current.add([photoFile()], 20))

    expect(result.current.uploads).toEqual([expect.objectContaining({ name: 'kunhar-river.jpg', failed: false })])
    expect(result.current.isUploading).toBe(true)
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith(fileUrl()))
    expect(link.bodies).toEqual([{ purpose: 'destination', contentType: 'image/jpeg', sizeBytes: 2_000_000 }])
    expect(bucket.uploads).toEqual([{ contentType: 'image/jpeg', bytes: 2_000_000 }])
    expect(result.current.uploads).toEqual([])
    expect(result.current.isUploading).toBe(false)
  })

  it('counts the progress from the bytes sent (AC-2)', async () => {
    const { onUploaded, result } = renderUploads({ storage: storageFailure })

    act(() => result.current.add([photoFile()], 20))

    expect(result.current.uploads[0]?.percent).toBe(0)
    await waitFor(() => expect(result.current.uploads[0]?.failed).toBe(true))
    expect(result.current.uploads[0]?.percent).toBe(100)
    expect(onUploaded).not.toHaveBeenCalled()
  })

  it('uploads only the valid files of a pick and lists the others (AC-3)', async () => {
    const { link, onUploaded, result } = renderUploads()

    act(() => result.current.add([photoFile('IMG_2041.heic', 10, 'image/heic'), photoFile()], 20))

    expect(result.current.rejected).toEqual([{ name: 'IMG_2041.heic', reason: 'Only JPG, PNG or WebP' }])
    await waitFor(() => expect(onUploaded).toHaveBeenCalledTimes(1))
    expect(link.bodies).toHaveLength(1)
  })

  it('marks a failed upload, and Try again uploads it again (AC-4)', async () => {
    let failures = 1
    const { bucket, onUploaded, result } = renderUploads({
      storage: () => {
        if (failures-- > 0) return storageFailure()
        return new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })
      },
    })

    act(() => result.current.add([photoFile()], 20))
    await waitFor(() => expect(result.current.uploads[0]?.failed).toBe(true))
    expect(result.current.isUploading).toBe(false)
    expect(onUploaded).not.toHaveBeenCalled()

    act(() => result.current.retry(result.current.uploads[0]!.key))
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith(fileUrl()))
    expect(bucket.uploads).toHaveLength(2)
    expect(result.current.uploads).toEqual([])
  })

  it('marks the row failed when the link is refused or the network fails (AC-4)', async () => {
    const answers = [() => apiError(429, 'Too many requests. Try again in a minute.'), () => HttpResponse.error()]
    const { result } = renderUploads({ presign: () => answers.shift()!() })

    act(() => result.current.add([photoFile('a.jpg'), photoFile('b.jpg')], 20))

    await waitFor(() => expect(result.current.uploads.map((row) => row.failed)).toEqual([true, true]))
    act(() => result.current.remove(result.current.uploads[0]!.key))
    expect(result.current.uploads.map((row) => row.name)).toEqual(['b.jpg'])
  })

  it('Cancel stops a running upload and drops its row (AC-4)', async () => {
    const answer = holdAnswer()
    const { bucket, onUploaded, result } = renderUploads({
      storage: async () => {
        await answer.held
        return new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })
      },
    })

    act(() => result.current.add([photoFile()], 20))
    await waitFor(() => expect(bucket.uploads).toHaveLength(1))
    act(() => result.current.cancel(result.current.uploads[0]!.key))
    answer.release()

    expect(result.current.uploads).toEqual([])
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(onUploaded).not.toHaveBeenCalled()
  })

  it('says uploads are not set up when the API answers 503, and drops the row (AC-5)', async () => {
    const { onUploaded, result } = renderUploads({ presign: () => apiError(503, 'Uploads are not set up') })

    act(() => result.current.add([photoFile()], 20))

    await waitFor(() => expect(result.current.notSetUp).toBe(true))
    expect(result.current.uploads).toEqual([])
    expect(onUploaded).not.toHaveBeenCalled()
  })

  it("shows the API's message for a 403 and sends a signed-out person to sign in", async () => {
    const answers = [() => apiError(403, 'You do not have permission to do this'), () => apiError(401, 'Sign in')]
    const { result } = renderUploads({ presign: () => answers.shift()!() })

    act(() => result.current.add([photoFile('a.jpg')], 20))
    await waitFor(() => expect(result.current.problem).toBe('You do not have permission to do this'))
    act(() => result.current.add([photoFile('b.jpg')], 20))

    await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/login/)))
  })
})
