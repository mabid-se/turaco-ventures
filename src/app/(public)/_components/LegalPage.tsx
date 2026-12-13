import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import {
  CALL_LINK,
  CALL_NUMBER,
  CONTACT_EMAIL,
  HOME_PAGE_LINK,
  OFFICE_ADDRESS,
  WHATSAPP_LINK,
  WHATSAPP_NUMBER,
} from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { ReactNode } from 'react'

export type LegalSection = { id: string; heading: string; content: ReactNode }

/** updatedOn: the day the owner approved this page's text, as YYYY-MM-DD (each page its own, spec M2-10-11 Q2 B). */
type LegalPageProps = { title: string; crumb: string; intro: string; updatedOn: string; sections: LegalSection[] }

const QUESTIONS = { id: 'questions', heading: 'Questions?' }
const ICON = 'mt-0.5 size-5 shrink-0 text-primary'

/** Classes for links and bullet lists inside the section text (the privacy and terms content use them). */
export const LEGAL_LINK = 'font-semibold text-foreground underline underline-offset-4 hover:no-underline'
/** A contact link on its own row is a 44 px tap target (spec M7-01 AC-10). */
const CONTACT_LINK = `${LEGAL_LINK} inline-flex min-h-11 items-center`
export const LEGAL_LIST = 'grid list-disc gap-1.5 pl-5'

/** The contacts that close both legal pages; +92 330 5978097 is the only tel: link (owner, November 9th, 2026). */
const QuestionsBlock = () => (
  <section aria-labelledby={QUESTIONS.id} className="scroll-mt-header-offset rounded-xl border bg-card p-5 shadow-sm">
    <h2 id={QUESTIONS.id} className="text-h3 text-card-foreground">
      {QUESTIONS.heading}
    </h2>
    <p className="mt-2 text-muted-foreground">Ask us about this page or about your details. A real person replies.</p>
    <ul className="mt-3 grid gap-1">
      <li className="flex items-center gap-3">
        <MessageCircle aria-hidden="true" className={ICON} />
        <a className={CONTACT_LINK} href={WHATSAPP_LINK}>
          WhatsApp {WHATSAPP_NUMBER}
        </a>
      </li>
      <li className="flex items-center gap-3">
        <Phone aria-hidden="true" className={ICON} />
        <a className={CONTACT_LINK} href={CALL_LINK}>
          Call {CALL_NUMBER}
        </a>
      </li>
      <li className="flex items-center gap-3">
        <Mail aria-hidden="true" className={ICON} />
        <a className={CONTACT_LINK} href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </li>
      <li className="flex gap-3 py-2.5">
        <MapPin aria-hidden="true" className={ICON} />
        <span className="text-muted-foreground">{OFFICE_ADDRESS}</span>
      </li>
    </ul>
  </section>
)

/**
 * The frame of /privacy and /terms (spec M1-07 AC-9, AC-10): the contact page's navy title band with the last updated
 * date, an "On this page" list, the sections as h2 regions and the Questions block. Static: no API call.
 */
const LegalPage = ({ title, crumb, intro, updatedOn, sections }: LegalPageProps) => (
  <>
    <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
      <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-10 lg:pt-32 lg:pb-12">
        <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: crumb }]} />
        <h1 id="page-title" className="mt-2 max-w-3xl text-h1 font-bold">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">{intro}</p>
        <p className="mt-3 text-sm text-inverse-foreground/80">Last updated: {formatCalendarDate(updatedOn)}</p>
      </div>
    </section>
    <div className="mx-auto grid w-full max-w-page gap-10 px-gutter pt-10 pb-section lg:grid-cols-start-64 lg:gap-14">
      <nav aria-label="On this page" className="lg:sticky lg:top-header-offset lg:self-start">
        <p className="text-sm font-semibold tracking-eyebrow text-muted-foreground uppercase">On this page</p>
        <ol className="mt-3 grid gap-1 border-l">
          {[...sections, QUESTIONS].map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="-ml-px flex min-h-11 items-center border-l-2 border-transparent pl-4 text-sm hover:border-primary hover:text-foreground"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="grid max-w-3xl content-start gap-10">
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={section.id} className="scroll-mt-header-offset">
            <h2 id={section.id} className="text-h3">
              {section.heading}
            </h2>
            <div className="mt-3 grid gap-3 text-muted-foreground">{section.content}</div>
          </section>
        ))}
        <QuestionsBlock />
      </div>
    </div>
  </>
)

export default LegalPage
