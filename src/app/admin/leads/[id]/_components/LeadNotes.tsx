'use client'

import { Input } from '@/app/_components/ui/input'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import { formatDateTime } from '@/lib/format/formatDate'
import { initialsOf } from '@/lib/utils'
import { History, Search } from 'lucide-react'
import { useState } from 'react'

import AddNoteForm from './AddNoteForm'

type Note = LeadDetail['notes'][number]

const matches = (note: Note, query: string) =>
  note.text.toLowerCase().includes(query) || Boolean(note.author?.name.toLowerCase().includes(query))

/**
 * Notes and history, oldest first as the API gives them (spec M2-05 AC-14): history (`kind`) as short lines, staff
 * notes as cards. One search matches the text or who added it, over the notes already loaded (no new request).
 */
const LeadNotes = ({ lead }: { lead: LeadDetail }) => {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const shown = lead.notes.filter((note) => matches(note, query))

  return (
    <section
      aria-labelledby="lead-notes-title"
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="lead-notes-title" className="mr-auto font-sans text-base font-semibold">
          Notes and history
        </h2>
        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search notes or names"
            placeholder="Search notes or names"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-full pl-10"
          />
        </div>
        <p className="text-sm text-muted-foreground">Oldest first</p>
      </div>
      <NoteList notes={shown} hasNotes={lead.notes.length > 0} />
      <AddNoteForm leadId={lead.id} />
    </section>
  )
}

const NoteList = ({ notes, hasNotes }: { notes: Note[]; hasNotes: boolean }) => {
  if (!hasNotes) return <p className="mt-4 text-sm text-muted-foreground">No notes yet.</p>
  if (notes.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-dashed px-4 py-8 text-center">
        <p className="font-semibold">No notes match</p>
        <p className="mt-1 text-sm text-muted-foreground">Try other words or another name, or clear the search.</p>
      </div>
    )
  }
  return (
    <ul
      aria-label="Notes and history"
      className="mt-4 flex flex-col gap-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} />
      ))}
    </ul>
  )
}

const NoteItem = ({ note }: { note: Note }) => {
  const author = note.author?.name ?? 'Turaco'
  if (note.kind === 'history') {
    return (
      <li data-kind="history" className="flex items-start gap-2 px-1 text-sm text-muted-foreground">
        <History aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          {note.text} · {author} · <time dateTime={note.createdAt}>{formatDateTime(note.createdAt)}</time>
        </span>
      </li>
    )
  }
  return (
    <li data-kind="staff" className="rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
        >
          {initialsOf(author)}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{author}</span>
          <time dateTime={note.createdAt} className="block text-xs text-muted-foreground">
            {formatDateTime(note.createdAt)}
          </time>
        </span>
      </div>
      <p className="mt-3 whitespace-pre-line">{note.text}</p>
    </li>
  )
}

export default LeadNotes
