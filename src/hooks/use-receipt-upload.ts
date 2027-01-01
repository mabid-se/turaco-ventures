'use client'

import { useEffect, useRef, useState } from 'react'

import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { receiptFileProblem } from '@/lib/expenses'

type ReceiptType = components['schemas']['PresignReceiptDto']['contentType']

export type ReceiptStatus = 'none' | 'uploading' | 'added' | 'failed'

type ReceiptState = {
  status: ReceiptStatus
  file: { name: string; size: number } | null
  percent: number
  /** The photo's saved address once uploaded, else ''. It may open nothing by itself (spec M9-09). */
  url: string
}

const EMPTY: ReceiptState = { status: 'none', file: null, percent: 0, url: '' }

/**
 * One receipt photo (spec M6-03 AC-7, AC-8; skill image-upload): checked, then a link from the API's receipt route
 * and a `PUT` straight to storage with its progress. `onChange` gets the address once uploaded, and '' when the photo
 * goes. A failed upload keeps its file for "Try again"; Cancel and Remove drop it, and nothing late comes back. An
 * expense's saved photo (`savedUrl`, spec M6-04b AC-5) starts as added. `preview` is the picked photo on this device, ''
 * for a saved one (spec M9-09 AC-5).
 */
export function useReceiptUpload(onChange: (url: string) => void, savedUrl = '') {
  const [state, setState] = useState<ReceiptState>(
    savedUrl ? { ...EMPTY, status: 'added', percent: 100, url: savedUrl } : EMPTY,
  )
  const [problem, setProblem] = useState<string | null>(null)
  const [signInError, setSignInError] = useState<unknown>(null)
  const [preview, setPreview] = useState('')
  const picked = useRef<File | null>(null)
  const request = useRef<XMLHttpRequest | null>(null)
  const job = useRef(0)
  const changed = useRef(onChange)

  useEffect(() => {
    changed.current = onChange
  })
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => () => URL.revokeObjectURL(preview), [preview])
  useSignInOn([signInError])

  const fail = (run: number) => {
    if (run === job.current) setState((current) => ({ ...current, status: 'failed' }))
  }

  const start = async (file: File) => {
    job.current += 1
    const run = job.current
    setState({ status: 'uploading', file: { name: file.name, size: file.size }, percent: 0, url: '' })
    let link: { uploadUrl: string; fileUrl: string }
    try {
      const body = { contentType: file.type as ReceiptType, sizeBytes: file.size }
      link = await apiRequest(() => sessionApiClient.POST('/api/v1/admin/expenses/receipt-upload', { body }))
    } catch (error) {
      if (run === job.current) setSignInError(error)
      return fail(run)
    }
    if (run !== job.current) return
    const put = new XMLHttpRequest()
    request.current = put
    put.upload.onprogress = (event) => {
      if (!event.lengthComputable || run !== job.current) return
      setState((current) => ({ ...current, percent: Math.round((event.loaded / event.total) * 100) }))
    }
    put.onload = () => {
      if (run !== job.current) return
      if (put.status < 200 || put.status >= 300) return fail(run)
      setState((current) => ({ ...current, status: 'added', percent: 100, url: link.fileUrl }))
      changed.current(link.fileUrl)
    }
    put.onerror = () => fail(run)
    put.open('PUT', link.uploadUrl)
    put.setRequestHeader('Content-Type', file.type)
    put.send(file)
  }

  const pick = (file: File) => {
    const reason = receiptFileProblem(file)
    setProblem(reason)
    if (reason) return
    picked.current = file
    setPreview(URL.createObjectURL(file))
    void start(file)
  }

  /** Cancel upload, Remove photo and Remove the receipt photo: back to no photo. */
  const remove = () => {
    job.current += 1
    request.current?.abort()
    request.current = null
    picked.current = null
    setPreview('')
    setProblem(null)
    setState(EMPTY)
    changed.current('')
  }

  const retry = () => {
    if (picked.current) void start(picked.current)
  }

  return { ...state, preview, problem, pick, cancel: remove, remove, retry }
}

export type ReceiptUpload = ReturnType<typeof useReceiptUpload>
