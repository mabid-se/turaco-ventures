import { canAssignLeads } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseLeadInbox } from '@/lib/lead-inbox'
import type { Metadata } from 'next'

import LeadsInbox from './_components/LeadsInbox'

export const metadata: Metadata = { title: `Leads | ${SITE_NAME}` }

type LeadsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Next.js search params as URLSearchParams, repeated keys kept (`?status=new&status=quoted`). */
const toSearchParams = (record: Record<string, string | string[] | undefined>) =>
  new URLSearchParams(Object.entries(record).flatMap(([key, value]) => [value ?? []].flat().map((item) => [key, item])))

/**
 * The leads inbox (spec M2-05, mockup `m2-09`): the super admin, admins and sales only (AC-1); the rest go to
 * `/403`. The list starts from the URL (AC-7); the API scopes it to the person.
 */
const LeadsPage = async ({ searchParams }: LeadsPageProps) => {
  const user = await requireUser('leads')
  const initial = parseLeadInbox(toSearchParams(await searchParams))
  return <LeadsInbox initial={initial} canAssign={canAssignLeads(user.role)} />
}

export default LeadsPage
