import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { mediaUploadHandlers, mediaUrl } from '@/test/handlers/gallery'
import { photoFile, storageFailure, storageHandlers } from '@/test/handlers/photos'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { createTestQueryClient, holdAnswer, openedEarlier, renderHookWithQuery } from '@/test/render'

import { useGalleryUploads } from './use-gallery-uploads'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Answer = (request: Request) => Response | Promise<Response>
const stored = () => new HttpResponse(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } })

function renderUploads({ presign, storage, save }: { presign?: Answer; storage?: Answer; save?: Answer } = {}) {
  const api = mediaUploadHandlers({ presign, save })
  const bucket = storageHandlers(storage)
  server.use(...api.handlers, ...bucket.handlers)
  const client = createTestQueryClient()
  const refreshed = openedEarlier(client, ['admin', 'media', 'list'])
  const view = renderHookWithQuery(() => useGalleryUploads(), client)
  const statuses = () => view.result.current.uploads.map((row) => row.status)
  return { api, bucket, refreshed, statuses, ...view }
}

describe('useGalleryUploads (spec M9-04 AC-3)', () => {
  it('gets a link, sends the file, saves it in the gallery and refreshes the list', async () => {
    const { api, bucket, refreshed, statuses, result } = renderUploads()

    act(() => result.current.add([photoFile('lake.jpg', 1000)]))
    expect(result.current.isUploading).toBe(true)

    await waitFor(() => expect(statuses()).toEqual(['added']))
    expect(api.links).toEqual([{ contentType: 'image/jpeg', sizeBytes: 1000 }])
    expect(bucket.uploads).toEqual([{ contentType: 'image/jpeg', bytes: 1000 }])
    expect(api.saves).toEqual([{ url: mediaUrl('new.jpg') }])
    expect(refreshed()).toEqual([['admin', 'media', 'list']])
    expect(result.current.isUploading).toBe(false)
  })

  it('names refused files and sends nothing for them', () => {
    const { api, result } = renderUploads()

    act(() => result.current.add([photoFile('IMG_2041.heic', 10, 'image/heic')]))

    expect(result.current.rejected).toEqual([{ name: 'IMG_2041.heic', reason: 'Only JPG, PNG, WebP or MP4' }])
    expect(result.current.uploads).toEqual([])
    expect(api.links).toEqual([])
  })

  it('sends one file at a time, and goes on after one fails', async () => {
    let sent = 0
    const { statuses, result } = renderUploads({ storage: () => (++sent === 1 ? storageFailure() : stored()) })

    act(() => result.current.add([photoFile('a.jpg', 10), photoFile('b.jpg', 10)]))
    expect(statuses()).toEqual(['uploading', 'waiting'])

    await waitFor(() => expect(statuses()).toEqual(['failed', 'added']))
    act(() => result.current.retry(result.current.uploads[0]!.key))
    await waitFor(() => expect(statuses()).toEqual(['added', 'added']))
  })

  it('does not send the file again when only the last step failed', async () => {
    let tries = 0
    const { api, bucket, statuses, result } = renderUploads({
      save: () => (++tries === 1 ? apiError(500, 'Boom') : HttpResponse.json({}, { status: 201 })),
    })

    act(() => result.current.add([photoFile('a.jpg', 10)]))
    await waitFor(() => expect(statuses()).toEqual(['failed']))
    act(() => result.current.retry(result.current.uploads[0]!.key))
    await waitFor(() => expect(statuses()).toEqual(['added']))

    expect(bucket.uploads).toHaveLength(1)
    expect(api.saves).toHaveLength(2)
  })

  it('sends the file again when the gallery says it never arrived', async () => {
    let tries = 0
    const { bucket, statuses, result } = renderUploads({
      save: () => (++tries === 1 ? apiError(400, 'Upload the file first') : HttpResponse.json({}, { status: 201 })),
    })

    act(() => result.current.add([photoFile('a.jpg', 10)]))
    await waitFor(() => expect(statuses()).toEqual(['failed']))
    act(() => result.current.retry(result.current.uploads[0]!.key))
    await waitFor(() => expect(statuses()).toEqual(['added']))

    expect(bucket.uploads).toHaveLength(2)
  })

  it('cancels a running file and starts the next', async () => {
    const answer = holdAnswer()
    let links = 0
    const { api, statuses, result } = renderUploads({
      presign: async () => {
        if (++links === 1) await answer.held
        return apiError(500, 'Boom')
      },
    })

    act(() => result.current.add([photoFile('a.jpg', 10), photoFile('b.jpg', 20)]))
    act(() => result.current.cancel(result.current.uploads[0]!.key))
    await waitFor(() => expect(statuses()).toEqual(['failed']))
    answer.release()

    expect(result.current.uploads[0]?.name).toBe('b.jpg')
    expect(api.links.map((body) => body.sizeBytes)).toContain(20)
  })

  it('stops adding when the storage is not set up (503)', async () => {
    const { result } = renderUploads({ presign: () => apiError(503, 'Not set up') })

    act(() => result.current.add([photoFile('a.jpg', 10), photoFile('b.jpg', 10)]))

    await waitFor(() => expect(result.current.notSetUp).toBe(true))
    expect(result.current.uploads).toEqual([])
  })

  it('goes to sign-in when the session ended (401)', async () => {
    const { result } = renderUploads({ presign: () => apiError(401, 'Please sign in to continue') })

    act(() => result.current.add([photoFile('a.jpg', 10)]))

    await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringContaining('/login?next=')))
  })
})
