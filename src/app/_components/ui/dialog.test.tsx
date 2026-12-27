import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Command, CommandDialog, CommandInput, CommandList } from './command'
import { Dialog, DialogContent, DialogTitle } from './dialog'

describe('DialogContent (spec M9-06)', () => {
  it('keeps a 16 px side gap on phones and 24 px from 640 px (AC-3, AC-4)', () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Add rate</DialogTitle>
        </DialogContent>
      </Dialog>,
    )

    expect(screen.getByRole('dialog', { name: 'Add rate' })).toHaveClass('inset-x-4', 'sm:inset-x-6')
  })
})

describe('CommandDialog (spec M9-06)', () => {
  it('keeps the side gap, and its list scrolls inside on a short screen (AC-4, AC-5)', () => {
    render(
      <CommandDialog open>
        <Command label="Search pages">
          <CommandInput />
          <CommandList />
        </Command>
      </CommandDialog>,
    )

    expect(screen.getByRole('dialog')).toHaveClass('inset-x-4', 'sm:inset-x-6', 'flex', 'max-h-viewport-md')
    expect(screen.getByRole('listbox')).toHaveClass('overflow-y-auto')
  })
})
