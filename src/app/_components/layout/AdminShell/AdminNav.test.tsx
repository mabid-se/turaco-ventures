import { render, screen, within } from '@testing-library/react'
import {
  Bed,
  Briefcase,
  Bus,
  CalendarCheck,
  ChartColumn,
  Compass,
  FileText,
  Globe,
  Images,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  MapPin,
  Route,
  ShieldBan,
  Star,
  Users,
} from 'lucide-react'
import { describe, expect, it } from 'vitest'

import { ADMIN_NAV_ITEMS, type AdminNavItem } from '@/lib/auth'
import AdminNav, { navIcon } from './AdminNav'

// Leads and Staff are not built yet (M2-05, M2-06); the menu shape is checked with them as plain props.
const ITEMS: AdminNavItem[] = [
  { name: 'Dashboard', link: '/admin', area: 'dashboard', section: 'Home' },
  { name: 'Leads', link: '/admin/leads', area: 'leads', section: 'Sales' },
  { name: 'Staff', link: '/admin/staff', area: 'staff', section: 'Admin' },
]

describe('AdminNav (spec M2-03 AC-4)', () => {
  it('lists the given items, Home on top and the others under their section heading', () => {
    render(<AdminNav items={ITEMS} currentPath="/admin" />)

    const nav = screen.getByRole('navigation', { name: 'Admin' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Dashboard', 'Leads', 'Staff'])
    expect(within(nav).getByText('Sales')).toBeInTheDocument()
    expect(within(nav).getByText('Admin')).toBeInTheDocument()
    expect(within(nav).queryByText('Home')).not.toBeInTheDocument()
  })

  it('marks the current page, also on nested pages, and Dashboard only on /admin', () => {
    render(<AdminNav items={ITEMS} currentPath="/admin/leads/42" />)

    expect(screen.getByRole('link', { name: 'Leads' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
  })

  it('names each link in a title, for the collapsed rail', () => {
    render(<AdminNav items={ITEMS.slice(0, 1)} currentPath="/admin" />)

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('title', 'Dashboard')
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  })
})

/** The icon of each menu item in the approved mockups (`m6-04` menu; spec M7-13 AC-1). */
const MOCKUP_ICONS: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Leads: Inbox,
  Quotations: FileText,
  'Booking requests': CalendarCheck,
  Destinations: MapPin,
  Trips: Route,
  Hotels: Bed,
  Transport: Bus,
  Gallery: Images,
  Vendors: Briefcase,
  'Trip runs': Compass,
  Reports: ChartColumn,
  Reviews: Star,
  Visitors: Globe,
  'Blocked addresses': ShieldBan,
  Staff: Users,
}

// The menu and the command palette (AC-2) both draw the icon `navIcon` picks.
describe('navIcon (spec M7-13)', () => {
  it('picks the mockup icon for every menu item (AC-1, AC-2)', () => {
    for (const item of ADMIN_NAV_ITEMS) expect(navIcon(item), item.name).toBe(MOCKUP_ICONS[item.name])
  })

  it('gives each content item its own icon, so the collapsed rail tells them apart (AC-3)', () => {
    const content = ADMIN_NAV_ITEMS.filter((item) => item.area === 'content')

    expect(content.map((item) => item.name)).toEqual(['Destinations', 'Trips', 'Hotels', 'Transport'])
    expect(new Set(content.map(navIcon)).size).toBe(4)
  })
})
