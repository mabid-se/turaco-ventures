'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { checkPhotoFiles, type RejectedFile } from '@/lib/photos'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

type PresignBody = components['schemas']['PresignUploadDto']

/** What the photos belong to; also the upload link's `purpose`. */
export type PhotoKind = PresignBody['purpose']

/** One file on its way to storage, or one whose upload failed (spec M3-01 AC-2, AC-4). */
export type UploadRow = { key: string; name: string; percent: number; failed: boolean }

type Job = { file: File; request?: XMLHttpRequest }

/**
 * Uploads picked photos straight to storage (spec M3-01 AC-2 to AC-5): an upload link from the API for each file, then
 * a `PUT` of the file with its progress. A finished upload leaves the list and hands its public address to
 * `onUploaded`; the file itself is not kept. Failed rows keep their file for "Try again". A 503 means the storage is
 * not set up: the row goes and adding stops. Leaving the editor stops every running upload.
 */
export function usePhotoUploads(kind: PhotoKind, onUploaded: (url: string) => void) {
  const router = useRouter()
  const [uploads, setUploads] = useState<UploadRow[]>([])
  const [rejected, setRejected] = useState<RejectedFile[]>([])
  const [notSetUp, setNotSetUp] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const jobs = useRef(new Map<string, Job>())
  const counter = useRef(0)
  const uploaded = useRef(onUploaded)

  useEffect(() => {
    uploaded.current = onUploaded
  })
  useEffect(() => {
    const running = jobs.current
    return () => running.forEach((job) => job.request?.abort())
  }, [])

  const update = (key: string, change: Partial<UploadRow>) =>
    setUploads((rows) => rows.map((row) => (row.key === key ? { ...row, ...change } : row)))
  const drop = (key: string) => {
    jobs.current.get(key)?.request?.abort()
    jobs.current.delete(key)
    setUploads((rows) => rows.filter((row) => row.key !== key))
  }

  const linkFailed = (key: string, error: unknown) => {
    if (error instanceof ApiError && error.status === 503) {
      setNotSetUp(true)
      drop(key)
      return
    }
    if (error instanceof ApiError && error.isUnauthorized) {
      router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
    }
    if (error instanceof ApiError && error.isForbidden) setProblem(error.message)
    update(key, { failed: true })
  }

  const start = async (key: string, file: File) => {
    const body = { purpose: kind, contentType: file.type as PresignBody['contentType'], sizeBytes: file.size }
    let link: { uploadUrl: string; fileUrl: string }
    try {
      link = await apiRequest(() => sessionApiClient.POST('/api/v1/admin/uploads/presign', { body }))
    } catch (error) {
      if (jobs.current.has(key)) linkFailed(key, error)
      return
    }
    const job = jobs.current.get(key)
    if (!job) return
    const request = new XMLHttpRequest()
    job.request = request
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) update(key, { percent: Math.round((event.loaded / event.total) * 100) })
    }
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) return update(key, { failed: true })
      jobs.current.delete(key)
      setUploads((rows) => rows.filter((row) => row.key !== key))
      uploaded.current(link.fileUrl)
    }
    request.onerror = () => update(key, { failed: true })
    request.open('PUT', link.uploadUrl)
    request.setRequestHeader('Content-Type', file.type)
    request.send(file)
  }

  const add = (files: File[], room: number, limit?: number) => {
    const { accepted, rejected: refused } = checkPhotoFiles(files, room, limit)
    setRejected(refused)
    const rows = accepted.map((file) => {
      counter.current += 1
      const key = `upload-${counter.current}`
      jobs.current.set(key, { file })
      return { key, name: file.name, percent: 0, failed: false }
    })
    setUploads((current) => [...current, ...rows])
    rows.forEach((row) => void start(row.key, jobs.current.get(row.key)!.file))
  }

  const retry = (key: string) => {
    const job = jobs.current.get(key)
    if (!job) return
    job.request = undefined
    update(key, { failed: false, percent: 0 })
    void start(key, job.file)
  }

  return {
    uploads,
    rejected,
    notSetUp,
    problem,
    isUploading: uploads.some((row) => !row.failed),
    add,
    retry,
    cancel: drop,
    remove: drop,
  }
}
