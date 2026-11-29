import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { newestLeads } from '@/test/handlers/leads'
import NewestLeads from './NewestLeads'

const rows = () => within(screen.getByRole('list')).getAllByRole('listitem')

describe('NewestLeads (spec M2-04)', () => {
  it('lists the leads in the order the API sends them, newest first (AC-3)', () => {
    render(<NewestLeads title="Newest leads" leads={newestLeads} showAssignee />)

    expect(screen.getByRole('heading', { level: 2, name: 'Newest leads' })).toBeInTheDocument()
    const names = ['Hamza Iqbal', 'Mehwish Siddiqui', 'Faisal Mahmood', 'Rabia Anwar', 'Kamran Shah']
    expect(rows()).toHaveLength(5)
    rows().forEach((row, index) => expect(within(row).getByText(names[index]!)).toBeInTheDocument())
  })

  it('shows initials, the request line, the status badge and the Pakistan date and time on a row (AC-3, Q3, Q4)', () => {
    render(<NewestLeads title="Newest leads" leads={newestLeads} showAssignee />)
    const [first, , third] = rows()

    expect(within(first!).getByText('HI')).toBeInTheDocument()
    expect(within(first!).getByText('Trip · Naran, Kaghan & Babusar Top Tour')).toBeInTheDocument()
    expect(within(first!).getByText('New')).toHaveAttribute('data-tone', 'info')
    expect(within(first!).getByText('November 17th, 2026, 9:42 AM')).toHaveAttribute(
      'datetime',
      '2026-11-17T04:42:00.000Z',
    )
    expect(within(third!).getByText('Transport · Skardu and Shigar')).toBeInTheDocument()
    expect(within(third!).getByText('In discussion')).toHaveAttribute('data-tone', 'warning')
  })

  it('shows the assignee, or Unassigned, to the super admin and admins (AC-4)', () => {
    render(<NewestLeads title="Newest leads" leads={newestLeads} showAssignee />)
    const [first, second] = rows()

    expect(within(first!).getByText('Unassigned')).toHaveAttribute('data-tone', 'outline')
    expect(within(second!).getByText('Bilal Ahmed')).toBeInTheDocument()
  })

  it('shows no assignee on the rows of a sales person (AC-4)', () => {
    render(<NewestLeads title="Your newest leads" leads={newestLeads} showAssignee={false} />)

    expect(screen.queryByText('Unassigned')).not.toBeInTheDocument()
    expect(screen.queryByText('Bilal Ahmed')).not.toBeInTheDocument()
  })

  it('says no leads yet when the list is empty (AC-5)', () => {
    render(<NewestLeads title="Newest leads" leads={[]} showAssignee />)

    expect(screen.getByRole('heading', { level: 3, name: 'No leads yet' })).toBeInTheDocument()
    expect(screen.getByText('Requests from the website show up here as soon as they come in.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('opens each lead from its row, and the inbox from "View all leads" (spec M2-05 AC-8)', () => {
    render(<NewestLeads title="Newest leads" leads={newestLeads} showAssignee />)

    expect(within(rows()[0]!).getByRole('link', { name: /Hamza Iqbal/ })).toHaveAttribute(
      'href',
      `/admin/leads/${newestLeads[0]!.id}`,
    )
    expect(screen.getByRole('link', { name: 'View all leads' })).toHaveAttribute('href', '/admin/leads')
  })
})
