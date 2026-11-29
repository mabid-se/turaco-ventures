import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import SearchBox from './SearchBox'

const renderBox = (value = '') => {
  const onSearch = vi.fn()
  const view = render(<SearchBox label="Search staff" placeholder="Name or email" value={value} onSearch={onSearch} />)
  return { onSearch, view }
}

describe('SearchBox (spec M2-05 AC-4, M2-06 AC-3)', () => {
  it('searches once typing stops, replacing the history entry', async () => {
    const { onSearch } = renderBox()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search staff' }), ' bilal ')

    expect(screen.getByRole('searchbox')).toHaveAttribute('placeholder', 'Name or email')
    await vi.waitFor(() => expect(onSearch).toHaveBeenCalledWith('bilal', 'replace'))
    expect(onSearch).toHaveBeenCalledOnce()
  })

  it('searches at once on Enter, adding a history entry', async () => {
    const { onSearch } = renderBox()

    await userEvent.type(screen.getByRole('searchbox'), 'sara{Enter}')

    expect(onSearch).toHaveBeenCalledWith('sara', 'push')
  })

  it('shows a search set from outside, such as Back or Clear filters', () => {
    const { onSearch, view } = renderBox('ayesha')
    expect(screen.getByRole('searchbox')).toHaveValue('ayesha')

    view.rerender(<SearchBox label="Search staff" placeholder="Name or email" value="" onSearch={onSearch} />)

    expect(screen.getByRole('searchbox')).toHaveValue('')
  })
})
