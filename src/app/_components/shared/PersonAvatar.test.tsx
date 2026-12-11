import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import PersonAvatar from '@/app/_components/shared/PersonAvatar'

describe('PersonAvatar', () => {
  it('shows the initials, hidden from screen readers, when there is no photo', () => {
    render(<PersonAvatar person={{ name: 'Nadia Hussain', image: null }} />)

    expect(screen.getByText('NH')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument()
  })

  it('shows the photo as a silent image', () => {
    render(<PersonAvatar person={{ name: 'Nadia Hussain', image: 'https://lh3.googleusercontent.com/a/nadia' }} />)

    expect(screen.getByRole('presentation')).toHaveAttribute('alt', '')
    expect(screen.queryByText('NH')).not.toBeInTheDocument()
  })

  it('takes a size: xs for lists, sm by default, md for headers', () => {
    render(<PersonAvatar person={{ name: 'Kamran Shah', image: null }} size="xs" />)

    expect(screen.getByText('KS')).toHaveAttribute('data-size', 'xs')
  })
})
