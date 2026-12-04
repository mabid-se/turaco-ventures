'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import AtAGlance from '@/app/admin/_components/FormPage/AtAGlance'
import FormSection from '@/app/admin/_components/FormPage/FormSection'
import ArchiveVendorDialog from '@/app/admin/vendors/_components/ArchiveVendorDialog'
import { useBankAccounts } from '@/hooks/use-vendor-bank-accounts'
import { useVendor } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import { VENDORS_PAGE_LINK } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { bankAccountsLine } from '@/lib/vendor-bank-accounts'
import { linkedLine, type VendorDetail as Vendor } from '@/lib/vendors'
import { Archive, ArrowLeft, Eye, SearchX } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import BankAccounts from './BankAccounts'
import BankAccountsDialog from './BankAccountsDialog'
import DetailsDialog from './DetailsDialog'
import { detailsSummary, DetailsView, GlanceFacts, glanceSummary } from './VendorFacts'
import VendorLinks from './VendorLinks'

type VendorDetailProps = {
  id: string
  /** The super admin and operations edit and archive; every other staff role only reads (spec M3-02 AC-12). */
  canEdit: boolean
  /** What the role does with the bank accounts: the super admin and accounts edit, operations read (spec M3-02b AC-10). */
  bank?: BankAccess
}

type BankAccess = 'edit' | 'read' | 'none'
type DialogName = 'details' | 'archive' | 'bank'

const BackLink = () => (
  <Link
    href={VENDORS_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Vendors
  </Link>
)

/**
 * One vendor (spec M3-02 AC-7, AC-9 to AC-12, mockup `m3-02`): loading, not found, the load error, or the page.
 */
const VendorDetail = ({ id, canEdit, bank = 'none' }: VendorDetailProps) => {
  const vendor = useVendor(id)

  if (vendor.error instanceof ApiError && vendor.error.status === 404) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Vendor not found"
        description="It may have been archived, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href={VENDORS_PAGE_LINK}>Back to vendors</Link>
          </Button>
        }
      />
    )
  }
  if (vendor.isError) {
    return (
      <ErrorState
        title="We could not load this vendor"
        message="We could not reach the server. Please try again in a minute."
        onRetry={() => void vendor.refetch()}
      />
    )
  }
  if (!vendor.data) {
    return (
      <div aria-busy="true" className="grid gap-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }
  return <VendorPage vendor={vendor.data} canEdit={canEdit} bank={bank} />
}

type VendorPageProps = { vendor: Vendor; canEdit: boolean; bank: BankAccess }

const VendorPage = ({ vendor, canEdit, bank }: VendorPageProps) => {
  const router = useRouter()
  const [dialog, setDialog] = useState<DialogName | null>(null)
  const accounts = useBankAccounts(vendor.id, bank !== 'none')
  const openChange = (which: DialogName) => (open: boolean) => setDialog(open ? which : null)
  const edit = canEdit ? () => setDialog('details') : undefined
  const editAccounts = bank === 'edit' && accounts.data ? () => setDialog('bank') : undefined
  const accountsLine = accounts.data ? bankAccountsLine(accounts.data) : null

  return (
    <>
      <BackLink />
      <header className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-info tabular-nums">{vendor.code}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-h2">{vendor.name}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            Added {formatDate(vendor.createdAt)} · Changed {formatDate(vendor.updatedAt)}
          </p>
        </div>
        {canEdit && (
          <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setDialog('archive')}>
            <Archive aria-hidden="true" />
            Archive vendor
          </Button>
        )}
      </header>
      <div className="mt-6 xl:flex xl:items-start xl:gap-8">
        <AtAGlance summary={glanceSummary(vendor)}>
          <GlanceFacts vendor={vendor} bankLine={accountsLine} />
        </AtAGlance>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6">
          <FormSection
            id="panel-details"
            title="Details"
            line="How we reach this vendor. Only the team sees them."
            summary={detailsSummary(vendor)}
            onEdit={edit}
          >
            <DetailsView vendor={vendor} />
          </FormSection>
          <FormSection
            id="panel-linked"
            title="Hotels and vehicles"
            line="Link them here or on the hotel or vehicle page. Archived ones are not shown."
            summary={linkedLine(vendor)}
          >
            <VendorLinks vendor={vendor} canEdit={canEdit} />
          </FormSection>
          {bank !== 'none' && (
            <FormSection
              id="panel-bank-accounts"
              title="Bank accounts and wallets"
              line="Where we pay this vendor, in order. Seen only by the super admin, accounts and operations."
              summary={accountsLine ?? 'Loading'}
              onEdit={editAccounts}
            >
              <BankAccounts accounts={accounts} canEdit={bank === 'edit'} />
            </FormSection>
          )}
        </div>
      </div>
      {editAccounts && (
        <BankAccountsDialog
          vendor={vendor}
          saved={accounts.data ?? []}
          open={dialog === 'bank'}
          onOpenChange={openChange('bank')}
        />
      )}
      {canEdit && (
        <>
          <DetailsDialog vendor={vendor} open={dialog === 'details'} onOpenChange={openChange('details')} />
          <ArchiveVendorDialog
            vendor={vendor}
            open={dialog === 'archive'}
            onOpenChange={openChange('archive')}
            onArchived={() => router.push(VENDORS_PAGE_LINK)}
          />
        </>
      )}
    </>
  )
}

export default VendorDetail
