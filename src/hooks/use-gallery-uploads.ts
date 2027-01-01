'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { checkGalleryFiles, GALLERY_UPLOAD_LIMIT, isVideoFile, type RejectedFile } from '@/lib/photos'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

type ContentType = components['schemas']['PresignMediaDto']['contentType']

export type GalleryUpload = {
  key: string
  name: string
  sizeBytes: number
  isVideo: boolean
  status: 'waiting' | 'uploading' | 'saving' | 'added' | 'failed'
  percent: number
}

/** `storedAt` is the file's address once storage has it, so "Try again" only repeats the last step. */
type Job = { file: File; request?: XMLHttpRequest; storedAt?: string }

const isOpen = ({ status }: GalleryUpload) => status === 'waiting' || status === 'uploading' || status === 'saving'

/** Sends the file straight to storage; rejects when it did not arrive or was stopped. */
const sendToStorage = (job: Job, uploadUrl: string, onPercent: (percent: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    job.request = request
    const fail = () => reject(new Error('The file did not reach the storage'))
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onPercent(Math.round((event.loaded / event.total) * 100))
    }
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : fail())
    request.onerror = fail
    request.onabort = fail
    request.open('PUT', uploadUrl)
    request.setRequestHeader('Content-Type', job.file.type)
    request.send(job.file)
  })

/**
 * Uploads to the gallery (spec M9-04 AC-3): for each file a link, the file to storage, then saving it in the gallery.
 * One file at a time, in order; a failed one waits for "Try again" while the others go on. A 503 means the storage is
 * not set up: the files that wait go, and adding stops. Leaving the page stops the running upload.
 */
export function useGalleryUploads() {
  const [uploads, setUploads] = useState<GalleryUpload[]>([])
  const [rejected, setRejected] = useState<RejectedFile[]>([])
  const [notSetUp, setNotSetUp] = useState(false)
  const [linkError, setLinkError] = useState<unknown>(null)
  const jobs = useRef(new Map<string, Job>())
  const counter = useRef(0)
  const save = useMutation({
    mutationFn: (url: string) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/media', { body: { url } })),
  })
  useSignInOn([linkError, save.error])

  useEffect(() => {
    const all = jobs.current
    return () => {
      const running = [...all.values()]
      all.clear()
      running.forEach((job) => job.request?.abort())
    }
  }, [])

  const update = (key: string, change: Partial<GalleryUpload>) =>
    setUploads((rows) => rows.map((row) => (row.key === key ? { ...row, ...change } : row)))

  const store = async (key: string, job: Job) => {
    const body = { contentType: job.file.type as ContentType, sizeBytes: job.file.size }
    let link: { uploadUrl: string; fileUrl: string }
    try {
      link = await apiRequest(() => sessionApiClient.POST('/api/v1/admin/media/upload', { body }))
    } catch (error) {
      if (jobs.current.has(key)) setLinkError(error)
      if (error instanceof ApiError && error.status === 503) {
        setNotSetUp(true)
        setUploads((rows) => rows.filter((row) => !isOpen(row)))
      }
      throw error
    }
    if (!jobs.current.has(key)) return
    await sendToStorage(job, link.uploadUrl, (percent) => update(key, { percent }))
    job.storedAt = link.fileUrl
  }

  const run = async (key: string) => {
    const job = jobs.current.get(key)
    if (!job) return
    update(key, { status: 'uploading' })
    try {
      if (!job.storedAt) await store(key, job)
      if (!job.storedAt || !jobs.current.has(key)) return
      update(key, { status: 'saving', percent: 100 })
      await save.mutateAsync(job.storedAt)
      jobs.current.delete(key)
      update(key, { status: 'added' })
    } catch (error) {
      // 400: the gallery found no such file in the storage, so the next try sends it again.
      if (error instanceof ApiError && error.status === 400) job.storedAt = undefined
      update(key, { status: 'failed', percent: 0 })
    }
  }

  // The next file starts once none is running.
  const isRunning = uploads.some((row) => row.status === 'uploading' || row.status === 'saving')
  const next = uploads.find((row) => row.status === 'waiting')?.key
  const start = useEffectEvent((key: string) => void run(key))
  useEffect(() => {
    if (!isRunning && next) start(next)
  }, [isRunning, next])

  const add = (files: File[]) => {
    const { accepted, rejected: refused } = checkGalleryFiles(
      files,
      GALLERY_UPLOAD_LIMIT - uploads.filter(isOpen).length,
    )
    setRejected(refused)
    const rows = accepted.map((file): GalleryUpload => {
      counter.current += 1
      const key = `file-${counter.current}`
      jobs.current.set(key, { file })
      return { key, name: file.name, sizeBytes: file.size, isVideo: isVideoFile(file), status: 'waiting', percent: 0 }
    })
    // A finished batch makes room for the new one.
    setUploads((current) => [...(current.every((row) => row.status === 'added') ? [] : current), ...rows])
  }

  const cancel = (key: string) => {
    const job = jobs.current.get(key)
    jobs.current.delete(key)
    job?.request?.abort()
    setUploads((rows) => rows.filter((row) => row.key !== key))
  }

  return {
    uploads,
    rejected,
    notSetUp,
    isUploading: uploads.some(isOpen),
    /** Files that are not in the gallery yet and would be lost by leaving. */
    openCount: uploads.filter(isOpen).length,
    add,
    cancel,
    retry: (key: string) => update(key, { status: 'waiting', percent: 0 }),
    dismiss: () => setUploads([]),
    dismissRejected: () => setRejected([]),
  }
}

export type GalleryUploads = ReturnType<typeof useGalleryUploads>
