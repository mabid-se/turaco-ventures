import {
  type AdminArea,
  type AdminNavItem,
  DESTINATIONS_PAGE_LINK,
  HOTELS_PAGE_LINK,
  isAdminLinkActive,
  TRANSPORT_PAGE_LINK,
  TRIPS_PAGE_LINK,
} from '@/lib/auth'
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
  MapPin,
  Mountain,
  Route,
  ShieldBan,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'

/** One icon per admin area, as in the m2-07 sidebar (Lucide). The command palette uses them too. */
export const AREA_ICONS: Record<AdminArea, LucideIcon> = {
  dashboard: LayoutDashboard,
  leads: Inbox,
  quotations: FileText,
  'quotation-building': FileText,
  'quotation-sharing': FileText,
  'booking-requests': CalendarCheck,
  'booking-requests-editing': CalendarCheck,
  reviews: Star,
  'review-moderation': Star,
  staff: Users,
  content: Mountain,
  'content-editing': Mountain,
  'trip-costs': Mountain,
  gallery: Images,
  'gallery-hiding': Images,
  'gallery-removing': Images,
  vendors: Briefcase,
  'vendor-editing': Briefcase,
  'vendor-bank-accounts': Briefcase,
  'vendor-bank-editing': Briefcase,
  'trip-runs': Compass,
  'trip-run-editing': Compass,
  'trip-run-summary': Compass,
  'expense-adding': Compass,
  expenses: Compass,
  'expense-books': Compass,
  payments: Compass,
  'payment-books': Compass,
  reports: ChartColumn,
  visitors: Globe,
  'ip-blocks': ShieldBan,
}

/** The four content pages share the `content` area but each has its own icon in the mockups (spec M7-13). */
const LINK_ICONS: Record<string, LucideIcon> = {
  [DESTINATIONS_PAGE_LINK]: MapPin,
  [TRIPS_PAGE_LINK]: Route,
  [HOTELS_PAGE_LINK]: Bed,
  [TRANSPORT_PAGE_LINK]: Bus,
}

/** A menu item's icon, for the sidebar and the command palette. */
export const navIcon = (item: AdminNavItem): LucideIcon => LINK_ICONS[item.link] ?? AREA_ICONS[item.area]

type AdminNavProps = {
  items: AdminNavItem[]
  currentPath: string
  /** Called when a link is chosen, so the phone sheet can close. */
  onNavigate?: () => void
}

const ItemList = ({ items, currentPath, onNavigate }: AdminNavProps) => (
  <ul className="grid gap-1">
    {items.map((item) => {
      const Icon = navIcon(item)
      return (
        <li key={item.link}>
          <Link
            href={item.link}
            title={item.name}
            onClick={onNavigate}
            aria-current={isAdminLinkActive(currentPath, item.link) ? 'page' : undefined}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-sidebar-foreground/85 transition-colors group-data-[state=closed]/rail:justify-center group-data-[state=closed]/rail:px-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground"
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className="truncate group-data-[state=closed]/rail:sr-only">{item.name}</span>
          </Link>
        </li>
      )
    })}
  </ul>
)

/**
 * The admin menu (spec M2-03 AC-4, m2-07 sidebar): Home items on top, then one group per section with its heading.
 * Inside the collapsed rail (`group/rail` with `data-state=closed`) the labels and headings turn screen-reader only
 * and each link keeps its name in a title.
 */
const AdminNav = ({ items, currentPath, onNavigate }: AdminNavProps) => {
  const sections = [...new Set(items.map((item) => item.section))].filter((section) => section !== 'Home')
  return (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 pt-2 pb-4">
      <ItemList
        items={items.filter((item) => item.section === 'Home')}
        currentPath={currentPath}
        onNavigate={onNavigate}
      />
      {sections.map((section) => (
        <div key={section} className="mt-5">
          <p className="px-3 pb-2 text-xs font-semibold tracking-eyebrow text-sidebar-foreground/65 uppercase group-data-[state=closed]/rail:sr-only">
            {section}
          </p>
          <ItemList
            items={items.filter((item) => item.section === section)}
            currentPath={currentPath}
            onNavigate={onNavigate}
          />
        </div>
      ))}
    </nav>
  )
}

export default AdminNav
