'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { useSaveCompanyPrices } from '@/hooks/use-trip-costs'
import { ApiError } from '@/lib/api'
import { companiesSchema } from '@/lib/trip-cost-rules'
import {
  companiesFrom,
  companyBodyOf,
  type CompanyInput,
  type CompanyPrice,
  MAX_COMPANIES,
  NEW_COMPANY,
} from '@/lib/trip-costs'

import { RemoveRow, RupeesField } from './CostFields'

type CompanyPricesFormProps = { tripId: string; companies: readonly CompanyPrice[]; onClose: () => void }
type CompanyField = `companies.${number}.${keyof CompanyInput}`

const isCompanyField = (name: string): name is CompanyField => /^companies\.\d+\.(name|price|city|note)$/.test(name)

/** The list's form (spec M9-01 AC-9): one Save sends every company; an empty list is saved too. */
const CompanyPricesForm = ({ tripId, companies, onClose }: CompanyPricesFormProps) => {
  const form = useForm<{ companies: CompanyInput[] }>({
    resolver: zodResolver(companiesSchema),
    defaultValues: { companies: companies.length > 0 ? companiesFrom(companies) : [NEW_COMPANY] },
  })
  const rows = useFieldArray({ control: form.control, name: 'companies' })
  const typed = useWatch({ control: form.control, name: 'companies' })
  const save = useSaveCompanyPrices(tripId)

  const submit = form.handleSubmit(async (values) => {
    try {
      await save.mutateAsync(companyBodyOf(values.companies))
      toast.success('List saved', { description: 'The average is up to date.' })
      onClose()
    } catch (error) {
      if (!(error instanceof ApiError) || error.isUnauthorized) return
      const known = Object.entries(error.fieldErrors).filter(([name]) => isCompanyField(name))
      known.forEach(([name, message], index) =>
        form.setError(name as CompanyField, { message }, { shouldFocus: index === 0 }),
      )
      if (known.length > 0) return
      toast.error('We could not save the list', { description: 'Your list is still here. Please try again.' })
    }
  })

  return (
    <form
      noValidate
      onSubmit={submit}
      className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <ul aria-label="Edit the companies">
        {rows.fields.map((row, index) => {
          const name = typed[index]?.name.trim() ?? ''
          const errors = form.formState.errors.companies?.[index]
          return (
            <li key={row.id} className="border-b px-4 py-4 sm:px-6">
              <div role="group" aria-label={name || 'New company'} className="lg:flex lg:items-start lg:gap-3">
                <div className="grid min-w-0 flex-1 gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                  <TextField
                    label="Company"
                    autoComplete="off"
                    maxLength={100}
                    error={errors?.name?.message}
                    {...form.register(`companies.${index}.name`)}
                  />
                  <RupeesField
                    label="Price a person"
                    error={errors?.price?.message}
                    {...form.register(`companies.${index}.price`)}
                  />
                  <TextField
                    label="City (optional)"
                    autoComplete="off"
                    maxLength={60}
                    error={errors?.city?.message}
                    {...form.register(`companies.${index}.city`)}
                  />
                  <TextField
                    label="Note (optional)"
                    autoComplete="off"
                    maxLength={200}
                    error={errors?.note?.message}
                    {...form.register(`companies.${index}.note`)}
                  />
                </div>
                <RemoveRow name={name || 'the new company'} onRemove={() => rows.remove(index)} />
              </div>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
        <Button
          type="button"
          variant="outline"
          disabled={rows.fields.length >= MAX_COMPANIES}
          onClick={() => rows.append(NEW_COMPANY)}
        >
          <Plus aria-hidden="true" />
          Add company
        </Button>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" disabled={save.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary" disabled={save.isPending} aria-busy={save.isPending}>
            {(save.isPending && 'Saving') || 'Save list'}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default CompanyPricesForm
