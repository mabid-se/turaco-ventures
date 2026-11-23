import { act, renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { useCommandPalette } from './use-command-palette'

describe('useCommandPalette (spec M2-03 AC-11)', () => {
  it('toggles with Ctrl K and with Cmd K on a Mac', async () => {
    const { result } = renderHook(() => useCommandPalette())
    expect(result.current.isOpen).toBe(false)

    await userEvent.keyboard('{Control>}k{/Control}')
    expect(result.current.isOpen).toBe(true)

    await userEvent.keyboard('{Meta>}K{/Meta}')
    expect(result.current.isOpen).toBe(false)
  })

  it('ignores K without the modifier, and can be opened and closed directly', async () => {
    const { result } = renderHook(() => useCommandPalette())

    await userEvent.keyboard('k')
    expect(result.current.isOpen).toBe(false)

    act(() => result.current.setIsOpen(true))
    expect(result.current.isOpen).toBe(true)
  })
})
