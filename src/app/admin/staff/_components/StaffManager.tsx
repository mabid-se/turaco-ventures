'use client'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { useStaffPage } from '@/hooks/use-staff-page'
import {
  clearedStaffPage,
  isStaffFiltered,
  type StaffInvite,
  type StaffMember,
  type StaffPageState,
  type StaffTab,
} from '@/lib/staff'
import { UserPlus } from 'lucide-react'
import { type KeyboardEvent, useCallback, useRef, useState } from 'react'

import InvitesList from './InvitesList'
import type { MemberAction } from './StaffCells'
import StaffDialogs, { type DialogState, type StaffDialog } from './StaffDialogs'
import StaffFilters from './StaffFilters'
import StaffList from './StaffList'

type StaffManagerProps = {
  initial: StaffPageState
  /** The signed-in super admin, whose own row has no actions (spec M2-06 AC-2). */
  meId: string
}

/**
 * The staff page (spec M2-06, mockup `m2-11`): the header with the whole team's counts (Q2 A) and "Invite staff",
 * then the Staff and Invites tabs, each with its list.
 */
const StaffManager = ({ initial, meId }: StaffManagerProps) => {
  const staffPage = useStaffPage(initial)
  const { state, update, team } = staffPage
  const [dialogs, setDialogs] = useState<DialogState>(null)
  const show = useCallback((dialog: StaffDialog) => setDialogs({ dialog, open: true }), [])
  const onAction = useCallback((kind: MemberAction, member: StaffMember) => show({ kind, member }), [show])
  const onCancel = useCallback((invite: StaffInvite) => show({ kind: 'cancel', invite }), [show])
  const invitesTotal = staffPage.invites.status === 'ready' ? staffPage.invites.total : null

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2">Staff</h1>
          {team && (
            <p className="mt-2 text-muted-foreground">
              <strong className="font-semibold text-foreground">{team.line.people}</strong> on the team ·{' '}
              {team.line.invites}
            </p>
          )}
        </div>
        <Button
          type="button"
          aria-haspopup="dialog"
          onClick={() => show({ kind: 'invite' })}
          className="active:scale-95"
        >
          <UserPlus aria-hidden="true" />
          Invite staff
        </Button>
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <StaffTabs
          tab={state.tab}
          counts={{ staff: team?.count ?? null, invites: invitesTotal }}
          onChange={(tab) => update({ ...state, tab, page: 1 })}
        />
        <div
          role="tabpanel"
          id={`panel-${state.tab}`}
          aria-labelledby={`tab-${state.tab}`}
          className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <Panel staffPage={staffPage} meId={meId} onAction={onAction} onCancel={onCancel} />
        </div>
      </div>
      <StaffDialogs state={dialogs} onClose={() => setDialogs((current) => current && { ...current, open: false })} />
    </>
  )
}

type PanelProps = {
  staffPage: ReturnType<typeof useStaffPage>
  meId: string
  onAction: (action: MemberAction, member: StaffMember) => void
  onCancel: (invite: StaffInvite) => void
}

const Panel = ({ staffPage, meId, onAction, onCancel }: PanelProps) => {
  const { state, update } = staffPage
  const toPage = (page: number) => update({ ...state, page })
  if (state.tab === 'invites') {
    return (
      <InvitesList
        list={staffPage.invites}
        page={state.page}
        onPageChange={toPage}
        onRetry={staffPage.retryInvites}
        onCancel={onCancel}
      />
    )
  }
  return (
    <>
      <StaffFilters state={state} onChange={update} />
      <StaffList
        list={staffPage.staff}
        page={state.page}
        filtered={isStaffFiltered(state)}
        meId={meId}
        onPageChange={toPage}
        onClear={() => update(clearedStaffPage(state))}
        onRetry={staffPage.retryStaff}
        onAction={onAction}
      />
    </>
  )
}

const TABS: { tab: StaffTab; label: string }[] = [
  { tab: 'staff', label: 'Staff' },
  { tab: 'invites', label: 'Invites' },
]

type StaffTabsProps = {
  tab: StaffTab
  counts: Record<StaffTab, number | null>
  onChange: (tab: StaffTab) => void
}

/** The two tabs; Left and Right move between them, as the tabs pattern asks. */
const StaffTabs = ({ tab, counts, onChange }: StaffTabsProps) => {
  const buttons = useRef<Record<StaffTab, HTMLButtonElement | null>>({ staff: null, invites: null })
  const move = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = tab === 'staff' ? 'invites' : 'staff'
    onChange(next)
    buttons.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="Staff and invites"
      className="flex scrollbar-none gap-6 overflow-x-auto border-b px-4 sm:px-5"
    >
      {TABS.map((item) => (
        <button
          key={item.tab}
          ref={(button) => {
            buttons.current[item.tab] = button
          }}
          type="button"
          role="tab"
          id={`tab-${item.tab}`}
          aria-selected={tab === item.tab}
          aria-controls={`panel-${item.tab}`}
          tabIndex={tab === item.tab ? 0 : -1}
          onClick={() => onChange(item.tab)}
          onKeyDown={move}
          className="relative inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 px-1 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground aria-selected:text-foreground aria-selected:after:opacity-100 motion-reduce:transition-none"
        >
          {item.label}
          {counts[item.tab] !== null && (
            <>
              {' '}
              <Badge variant="secondary">{counts[item.tab]}</Badge>
            </>
          )}
        </button>
      ))}
    </div>
  )
}

export default StaffManager
