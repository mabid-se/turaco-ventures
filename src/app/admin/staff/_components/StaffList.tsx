'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import type { StaffPageList } from '@/hooks/use-staff-page'
import { STAFF_PAGE_SIZE, type StaffMember } from '@/lib/staff'
import { SearchX, Users } from 'lucide-react'

import type { MemberAction } from './StaffCells'
import StaffRows from './StaffRows'

type StaffListProps = {
  list: StaffPageList<StaffMember>
  page: number
  filtered: boolean
  meId: string
  onPageChange: (page: number) => void
  onClear: () => void
  onRetry: () => void
  onAction: (action: MemberAction, member: StaffMember) => void
}

/**
 * The Staff tab's results (spec M2-06 AC-2, AC-4, AC-11): the rows with the pages, or the loading, only-you, no-match
 * and error states of Error behavior.
 */
const StaffList = ({ list, page, filtered, meId, onPageChange, onClear, onRetry, onAction }: StaffListProps) => {
  if (list.status === 'error') {
    return (
      <div className="p-4">
        <ErrorState
          title="We could not load this list"
          message="Check your connection and try again."
          onRetry={onRetry}
        />
      </div>
    )
  }
  if (list.status === 'ready' && list.total === 0 && filtered) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<SearchX />}
          title="Nobody matches these filters"
          description="Try another name, email or phone, or clear the filters."
          action={
            <Button type="button" variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          }
        />
      </div>
    )
  }

  const ready = list.status === 'ready'
  return (
    <>
      <StaffRows
        members={ready ? list.rows : []}
        isLoading={!ready}
        isRefreshing={ready && list.isPaging}
        meId={meId}
        onAction={onAction}
      />
      {ready && !filtered && list.total <= 1 && (
        <div className="border-t p-4">
          <EmptyState icon={<Users />} title="Only you so far" description="Invite your team to share the work." />
        </div>
      )}
      {ready && list.total > 0 && (
        <ListPages
          page={page}
          pageCount={list.pageCount}
          pageSize={STAFF_PAGE_SIZE}
          total={list.total}
          isPaging={list.isPaging}
          onPageChange={onPageChange}
        />
      )}
    </>
  )
}

export default StaffList
