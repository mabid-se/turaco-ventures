'use client'

import { Pencil } from 'lucide-react'
import { useState } from 'react'

import FormAlert from '@/app/_components/shared/FormAlert'
import TextField from '@/app/_components/shared/form/TextField'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { useCategoryChanges, useCategoryNameForm } from '@/hooks/use-expense-categories'
import { vendorFailureOf } from '@/hooks/use-vendors'
import type { ExpenseCategory } from '@/lib/expenses'

type Changes = ReturnType<typeof useCategoryChanges>

type RenameProps = { category: ExpenseCategory; changes: Changes; onDone: () => void }

/** "New name for Meals" with Cancel and "Save name" (spec M6-04 AC-9); a taken name stays under the field. */
const RenameForm = ({ category, changes, onDone }: RenameProps) => {
  const rename = useCategoryNameForm(
    category.name,
    (name) => changes.change.mutateAsync({ id: category.id, name }),
    onDone,
  )
  const { errors } = rename.form.formState
  return (
    <form noValidate onSubmit={rename.submit} aria-label={`Rename ${category.name}`} className="grid gap-3 pb-2">
      <TextField
        label={`New name for ${category.name}`}
        description="Older expenses show the new name too."
        maxLength={40}
        // The field replaces the Rename button the person just pressed, so focus moves into it (WCAG 2.4.3).
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        error={errors.name?.message}
        {...rename.form.register('name')}
      />
      {rename.failure && <FormAlert>{rename.failure}</FormAlert>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" disabled={rename.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={rename.isPending} aria-busy={rename.isPending || undefined}>
          {rename.isPending ? 'Saving…' : 'Save name'}
        </Button>
      </div>
    </form>
  )
}

type CategoryRowProps = { category: ExpenseCategory; changes: Changes }

/** One category (AC-8, AC-9): its name, "Not in use" when turned off, Rename, and Turn off or Turn on. */
const CategoryRow = ({ category, changes }: CategoryRowProps) => {
  const [isRenaming, setRenaming] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const { name, isActive } = category
  const toggle = () => {
    setFailure(null)
    changes.change.mutate(
      { id: category.id, isActive: !isActive },
      { onError: (error) => setFailure(vendorFailureOf(error)) },
    )
  }
  const switchLabel = isActive ? 'Turn off' : 'Turn on'
  return (
    <li className="px-3 py-1.5">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold">{name}</span>
          {!isActive && <Badge variant="outline">Not in use</Badge>}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Rename ${name}`}
            aria-expanded={isRenaming}
            onClick={() => setRenaming(true)}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            data-active={isActive}
            aria-label={`${switchLabel} ${name}`}
            disabled={changes.change.isPending}
            onClick={toggle}
            className="data-[active=false]:border data-[active=false]:border-input"
          >
            {switchLabel}
          </Button>
        </span>
      </div>
      {failure && <FormAlert className="mb-2">{failure}</FormAlert>}
      {isRenaming && <RenameForm category={category} changes={changes} onDone={() => setRenaming(false)} />}
    </li>
  )
}

export default CategoryRow
