import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useVerifyCountdown } from './use-verify-countdown'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useVerifyCountdown (spec M2-01 AC-5, AC-6)', () => {
  it('counts down each second and goes on after 5 seconds', () => {
    const onDone = vi.fn()
    const { result } = renderHook(() => useVerifyCountdown({ enabled: true, onDone }))

    expect(result.current.secondsLeft).toBe(5)
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.secondsLeft).toBe(4)
    act(() => vi.advanceTimersByTime(3000))
    expect(onDone).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1000))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('stops for good when asked', () => {
    const onDone = vi.fn()
    const { result } = renderHook(() => useVerifyCountdown({ enabled: true, onDone }))

    act(() => result.current.stop())
    act(() => vi.advanceTimersByTime(10_000))

    expect(result.current.isStopped).toBe(true)
    expect(onDone).not.toHaveBeenCalled()
  })

  it.each([
    ['a key press', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))],
    ['a focus move', () => document.body.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))],
  ])('stops on %s', (_, interact) => {
    const onDone = vi.fn()
    const { result } = renderHook(() => useVerifyCountdown({ enabled: true, onDone }))

    act(interact)
    act(() => vi.advanceTimersByTime(10_000))

    expect(result.current.isStopped).toBe(true)
    expect(onDone).not.toHaveBeenCalled()
  })

  it('never runs when it is not enabled (an expired link)', () => {
    const onDone = vi.fn()
    renderHook(() => useVerifyCountdown({ enabled: false, onDone }))

    act(() => vi.advanceTimersByTime(10_000))

    expect(onDone).not.toHaveBeenCalled()
  })
})
