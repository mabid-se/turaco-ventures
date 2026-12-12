'use client'

import { reportError } from '@/lib/error-reporting'
import { type ComponentType, useEffect, useState } from 'react'

type Loader<Props> = () => Promise<{ default: ComponentType<Props> }>

/**
 * Loads a component's code only once it is wanted (spec M7-02 AC-6), so a page does not carry it until then. `load`
 * must keep its identity (define it outside the component). A failed load is reported once (spec M7-03 AC-2) and
 * `retry` loads again (AC-7).
 */
export function useLazyComponent<Props>(load: Loader<Props>, wanted: boolean) {
  const [Component, setComponent] = useState<ComponentType<Props> | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!wanted || Component || failed) return
    let live = true
    load()
      .then((loaded) => {
        if (live) setComponent(() => loaded.default)
      })
      .catch((error: unknown) => {
        if (!live) return
        setFailed(true)
        reportError(error)
      })
    return () => {
      live = false
    }
  }, [load, wanted, Component, failed])

  return { Component, failed, retry: () => setFailed(false) }
}
