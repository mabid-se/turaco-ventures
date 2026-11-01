import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { useScrolled } from './use-scrolled'

function scrollTo(y: number) {
  act(() => {
    window.scrollY = y
    window.dispatchEvent(new Event('scroll'))
  })
}

describe('useScrolled', () => {
  afterEach(() => {
    window.scrollY = 0
  })

  it('turns true after scrolling past the threshold and false at the top', () => {
    const { result } = renderHook(() => useScrolled(8))
    expect(result.current).toBe(false)

    scrollTo(8)
    expect(result.current).toBe(false)

    scrollTo(9)
    expect(result.current).toBe(true)

    scrollTo(0)
    expect(result.current).toBe(false)
  })

  it('reads the position on mount, for a page opened half way down', () => {
    window.scrollY = 400
    const { result } = renderHook(() => useScrolled(8))
    expect(result.current).toBe(true)
  })
})
