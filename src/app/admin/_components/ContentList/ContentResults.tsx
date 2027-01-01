'use client'

import { Archive, SearchX } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import type { ContentList } from '@/hooks/use-content-list'
import { clearedContentList, type ContentChips, CONTENT_PAGE_SIZE, isContentFiltered } from '@/lib/content-list'

/** The resource's own words for each state, from the mockup `m3-07`. */
export type ContentTexts = {
  loadError: string
  noMatch: string
  noMatchHint: string
  none: string
  noneHint: string
  noneIcon: ReactNode
  /** The Archived tab's words; a list without tabs (the quotations, spec M4-11) has none. */
  noneArchived?: string
  noneArchivedHint?: string
  archivedNote?: string
}

export type ContentRowsArgs<Row> = { rows: Row[]; archived: boolean; isLoading: boolean; isRefreshing: boolean }

type ContentResultsProps<Chips extends ContentChips, Row> = {
  content: ContentList<Chips, Row>
  texts: ContentTexts
  canEdit: boolean
  add?: { label: string; href: string }
  /** What an empty list offers instead of the `add` link, such as the gallery's Upload (spec M9-04). */
  emptyAction?: ReactNode
  children: (args: ContentRowsArgs<Row>) => ReactNode
}

const NETWORK_LINE = 'We could not reach the server. Please try again in a minute.'

/**
 * The tab's results (spec M3-03 AC-1, AC-3, Error behavior): the rows with the pages, or the loading, empty, no-match
 * and error states. The archived tab starts with its note.
 */
const ContentResults = <Chips extends ContentChips, Row>(props: ContentResultsProps<Chips, Row>) => {
  const { content, texts, canEdit, add, emptyAction, children } = props
  const { state, update, list, retry } = content
  const archived = state.tab === 'archived'

  if (list.isError) {
    return (
      <div className="p-4">
        <ErrorState title={texts.loadError} message={NETWORK_LINE} onRetry={retry} />
      </div>
    )
  }
  const answer = list.data
  if (answer && answer.meta.total === 0) {
    return (
      <div className="p-4">
        <NoRows
          texts={texts}
          filtered={isContentFiltered(state)}
          archived={archived}
          action={emptyAction ?? (canEdit && add && <AddButton {...add} />)}
          onClear={() => update(clearedContentList(state))}
        />
      </div>
    )
  }

  const isRefreshing = list.isPlaceholderData
  return (
    <>
      {archived && (
        <p className="flex items-start gap-2 border-b px-4 py-3 text-sm text-muted-foreground sm:px-5">
          <Archive aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {texts.archivedNote}
        </p>
      )}
      {children({ rows: answer?.data ?? [], archived, isLoading: !answer, isRefreshing })}
      {answer && (
        <ListPages
          page={state.page}
          pageCount={Math.max(1, Math.ceil(answer.meta.total / answer.meta.pageSize))}
          pageSize={CONTENT_PAGE_SIZE}
          total={answer.meta.total}
          isPaging={isRefreshing}
          onPageChange={(page) => update({ ...state, page })}
        />
      )}
    </>
  )
}

const AddButton = ({ label, href }: { label: string; href: string }) => (
  <Button asChild>
    <Link href={href}>{label}</Link>
  </Button>
)

type NoRowsProps = { texts: ContentTexts; filtered: boolean; archived: boolean; action: ReactNode; onClear: () => void }

/** No match for the filters, nothing archived, or nothing at all (with the add button for editors). */
const NoRows = ({ texts, filtered, archived, action, onClear }: NoRowsProps) => {
  if (filtered) {
    return (
      <EmptyState
        icon={<SearchX />}
        title={texts.noMatch}
        description={texts.noMatchHint}
        action={
          <Button type="button" variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    )
  }
  if (archived) {
    return <EmptyState icon={<Archive />} title={texts.noneArchived ?? ''} description={texts.noneArchivedHint ?? ''} />
  }
  return <EmptyState icon={texts.noneIcon} title={texts.none} description={texts.noneHint} action={action} />
}

export default ContentResults
