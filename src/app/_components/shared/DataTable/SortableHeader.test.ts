import { describe, expect, it } from 'vitest'

import { nextSort, sortStateOf } from './SortableHeader'

describe('nextSort', () => {
  it('cycles a column from none to ascending to descending to none', () => {
    expect(nextSort(null, 'rooms')).toEqual({ id: 'rooms', desc: false })
    expect(nextSort({ id: 'rooms', desc: false }, 'rooms')).toEqual({ id: 'rooms', desc: true })
    expect(nextSort({ id: 'rooms', desc: true }, 'rooms')).toBeNull()
  })

  it('starts ascending when another column was sorted', () => {
    expect(nextSort({ id: 'name', desc: true }, 'rooms')).toEqual({ id: 'rooms', desc: false })
    expect(sortStateOf({ id: 'name', desc: true }, 'rooms')).toBe('none')
  })
})
