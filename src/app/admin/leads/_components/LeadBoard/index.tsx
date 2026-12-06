'use client'

import { useLeadBoard, useLeadMove } from '@/hooks/use-lead-board'
import type { LeadInboxState } from '@/lib/lead-inbox'
import type { LeadListItem, LeadStatus } from '@/lib/leads'
import {
  DndContext,
  type DragStartEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useState } from 'react'

import BoardList from './BoardList'
import LeadPreview from './LeadPreview'
import StatusList from './StatusList'

type LeadBoardProps = {
  state: LeadInboxState
  /** The super admin and admins: the assignee on rows and in the preview. */
  canAssign: boolean
}

/**
 * The board's split view (spec M4-01, mockup `m4-01` design C): the statuses on the left, the chosen status's leads
 * in the middle, the chosen lead on the right from 1280 px. A mouse drag starts after a few pixels, so a click still
 * picks the row; a touch drag after a short press, so the board still scrolls (AC-11).
 */
const LeadBoard = ({ state, canAssign }: LeadBoardProps) => {
  const board = useLeadBoard(state)
  const mover = useLeadMove()
  const [chosenStatus, setChosenStatus] = useState<LeadStatus>()
  const [previewId, setPreviewId] = useState<string>()
  const [dragged, setDragged] = useState<LeadListItem>()
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  )

  const column = board.columns.find((item) => item.status === chosenStatus) ?? board.columns[0]
  if (!column) return null
  const preview = column.leads.find((lead) => lead.id === previewId) ?? column.leads[0]

  const onDragStart = ({ active }: DragStartEvent) =>
    setDragged((active.data.current as { lead?: LeadListItem } | undefined)?.lead)

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={(event) => {
        setDragged(undefined)
        mover.onDragEnd(event)
      }}
      onDragCancel={() => setDragged(undefined)}
    >
      <div className="flex items-start gap-4">
        <StatusList columns={board.columns} total={board.total} chosen={column.status} onChoose={setChosenStatus} />
        <BoardList
          column={column}
          canAssign={canAssign}
          previewId={preview?.id}
          isMoving={mover.isMoving}
          onPreview={setPreviewId}
          onMove={mover.move}
          onShowMore={() => board.showMore(column.status)}
          onRetry={() => board.retry(column.status)}
        />
        <LeadPreview
          lead={preview}
          canAssign={canAssign}
          isBusy={Boolean(preview && mover.isMoving(preview.id))}
          onMove={mover.move}
        />
      </div>
      <DragOverlay dropAnimation={null}>{dragged && <DraggedRow lead={dragged} />}</DragOverlay>
    </DndContext>
  )
}

/** The lifted row that follows the pointer (spec M4-01 UI states "Dragging"). */
const DraggedRow = ({ lead }: { lead: LeadListItem }) => (
  <div className="w-72 cursor-grabbing rounded-xl border bg-card px-4 py-3 shadow-lg">
    <p className="truncate text-sm font-semibold">{lead.name}</p>
    <p className="text-xs text-muted-foreground tabular-nums">{lead.leadNumber}</p>
  </div>
)

export default LeadBoard
