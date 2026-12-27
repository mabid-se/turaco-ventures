'use client'

import { Loader2, Plus, Tag } from 'lucide-react'
import { useState } from 'react'

import ErrorState from '@/app/_components/shared/ErrorState'
import FormAlert from '@/app/_components/shared/FormAlert'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useAllExpenseCategories, useCategoryChanges, useCategoryNameForm } from '@/hooks/use-expense-categories'

import CategoryRow from './CategoryRow'

type Changes = ReturnType<typeof useCategoryChanges>

/** "New category" with Add (spec M6-04 AC-8): 2 to 40 characters; the field empties once added. */
const AddCategory = ({ changes }: { changes: Changes }) => {
  const add = useCategoryNameForm(
    '',
    (name) => changes.add.mutateAsync(name),
    () => undefined,
  )
  const { errors } = add.form.formState
  return (
    <form noValidate onSubmit={add.submit} aria-label="Add a category" className="grid gap-2">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label="New category"
            description="2 to 40 characters."
            placeholder="For example: Porter"
            maxLength={40}
            error={errors.name?.message}
            {...add.form.register('name')}
          />
        </div>
        <Button type="submit" className="mt-6.5" disabled={add.isPending} aria-busy={add.isPending || undefined}>
          {add.isPending && <Loader2 aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {!add.isPending && <Plus aria-hidden="true" />}
          {add.isPending ? 'Adding…' : 'Add'}
        </Button>
      </div>
      {add.failure && <FormAlert>{add.failure}</FormAlert>}
    </form>
  )
}

/** Every category by name, each with its own actions (AC-8, AC-9). */
const CategoryList = ({ changes }: { changes: Changes }) => {
  const categories = useAllExpenseCategories()
  if (categories.isError) {
    return (
      <ErrorState
        title="We could not load the categories"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void categories.refetch()}
      />
    )
  }
  if (!categories.data) {
    return (
      <section aria-label="Loading the categories" aria-busy="true" className="grid gap-2">
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-11 rounded-lg" />
        ))}
      </section>
    )
  }
  return (
    <ul aria-label="Expense categories" className="divide-y rounded-xl border">
      {categories.data.map((category) => (
        <CategoryRow key={category.id} category={category} changes={changes} />
      ))}
    </ul>
  )
}

/**
 * "Manage categories" (spec M6-04 AC-8, AC-9, M6-08 Q3 A, mockup `m6-02`): for the super admin and accounts. Categories
 * are added, renamed, turned off and on, never deleted.
 */
const ManageCategories = () => {
  const [isOpen, setOpen] = useState(false)
  const changes = useCategoryChanges()
  return (
    <>
      <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Tag aria-hidden="true" />
        Manage categories
      </Button>
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg lg:max-h-viewport-xl">
          <div className="border-b p-5 sm:px-6">
            <DialogTitle className="font-sans text-lg font-semibold">Manage categories</DialogTitle>
            <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
              Used to sort the expenses of every trip run.
            </DialogDescription>
          </div>
          <div className="grid gap-4 p-5 sm:px-6">
            <AddCategory changes={changes} />
            <CategoryList changes={changes} />
            <p className="text-sm text-muted-foreground">
              A category that is turned off is hidden from new expenses; older expenses keep it. Categories are never
              deleted.
            </p>
          </div>
          <div className="flex justify-end border-t p-4 sm:px-6">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ManageCategories
