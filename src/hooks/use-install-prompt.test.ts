import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { offerInstall, onIphone, openedFromHomeScreen } from '@/test/install-offer'

import { useInstallPrompt, useInstallSupport } from './use-install-prompt'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A staff page: the shell catches the offer, the add-expense screen reads it. */
const openPage = () =>
  renderHook(() => {
    useInstallSupport()
    return useInstallPrompt()
  })

describe('useInstallPrompt (spec M6-07)', () => {
  it('stays hidden until the browser offers to install, then offers it and keeps the browser bar away (AC-4)', () => {
    const { result } = openPage()
    expect(result.current.status).toBe('hidden')

    const { event } = offerInstall()

    expect(result.current.status).toBe('install')
    expect(event.defaultPrevented).toBe(true)
  })

  it.each(['accepted', 'dismissed'] as const)(
    'opens the browser dialog once and hides, whatever the answer (%s, AC-5)',
    async (outcome) => {
      const { result } = openPage()
      const { prompt } = offerInstall(outcome)

      await act(() => result.current.install())
      await act(() => result.current.install())

      expect(prompt).toHaveBeenCalledOnce()
      expect(result.current.status).toBe('hidden')
    },
  )

  it('hides on Not now and stays hidden in this browser, also on the next visit (AC-6)', () => {
    const { result, unmount } = openPage()
    offerInstall()
    act(() => result.current.dismiss())
    expect(result.current.status).toBe('hidden')
    unmount()

    const view = openPage()
    offerInstall()

    expect(view.result.current.status).toBe('hidden')
  })

  it('stays hidden when the app was opened from the home screen (AC-7)', () => {
    openedFromHomeScreen()
    const { result } = openPage()

    offerInstall()

    expect(result.current.status).toBe('hidden')
  })

  it('hides once the app is installed from the browser menu (AC-7)', () => {
    const { result } = openPage()
    offerInstall()

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })

    expect(result.current.status).toBe('hidden')
  })

  it('offers the Share steps on an iPhone, where websites have no install event (AC-8)', () => {
    onIphone()
    const { result } = openPage()

    expect(result.current.status).toBe('iphone')

    act(() => result.current.dismiss())
    expect(result.current.status).toBe('hidden')
  })

  it('stays hidden on an iPhone that opened the app from the home screen (AC-8)', () => {
    onIphone()
    openedFromHomeScreen()

    expect(openPage().result.current.status).toBe('hidden')
  })
})
