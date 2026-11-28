import { LEGAL_LINK, LEGAL_LIST, type LegalSection } from '@/app/(public)/_components/LegalPage'
import CancellationTable from '@/app/(public)/terms/_components/CancellationTable'
import { PRIVACY_PAGE_LINK, REQUEST_QUOTE_PAGE_LINK } from '@/lib/constants'
import Link from 'next/link'

/** The day the owner approved the terms text, shown as "Last updated" (spec M1-07 Decision Q1, M2-10-11 AC-8). */
export const TERMS_UPDATED_ON = '2026-11-15'

/**
 * The terms and conditions (spec M1-07 AC-10, terms outline; Decisions Q1, Q2 and Q6): the owner's printed terms
 * (docs/reference/trip-terms-original.md) in plain English with the same meaning, plus the website parts. Change
 * TERMS_UPDATED_ON whenever this text changes.
 */
export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'about-these-terms',
    heading: 'About these terms',
    content: (
      <>
        <p>
          These terms apply to every trip, hotel and transport booking with Turaco Ventures, whether you book through
          this website, on WhatsApp or by phone. In these terms &quot;we&quot; and &quot;us&quot; means Turaco Ventures
          and &quot;you&quot; means every member who travels with us.
        </p>
        <p>Please read them before you register: we follow them strictly.</p>
      </>
    ),
  },
  {
    id: 'quotes-and-prices',
    heading: 'Quotes and prices',
    content: (
      <>
        <p>
          You can{' '}
          <Link className={LEGAL_LINK} href={REQUEST_QUOTE_PAGE_LINK}>
            request a quote
          </Link>{' '}
          for free and without any obligation. Our quotes and prices are in Pakistani rupees (PKR).
        </p>
        <p>
          Prices on this website, such as &quot;From PKR 16,500&quot;, are a guide. Your quotation says what is included
          and what you pay.
        </p>
      </>
    ),
  },
  {
    id: 'registration',
    heading: 'Registration and the undertaking form',
    content: (
      <p>
        At the start of the trip every member signs an undertaking form with the trip details and these terms, and adds
        a thumb impression and a copy of their CNIC (or B-form or passport). This is required to travel. Our{' '}
        <Link className={LEGAL_LINK} href={PRIVACY_PAGE_LINK}>
          privacy policy
        </Link>{' '}
        explains how we keep it.
      </p>
    ),
  },
  {
    id: 'our-trips',
    heading: 'Our trips',
    content: (
      <p>
        Every trip is privately organised by Turaco Ventures. Our trips are not run by, or associated with, any
        organisation, institute or department.
      </p>
    ),
  },
  {
    id: 'cancellation-by-you',
    heading: 'Cancellation by you',
    content: (
      <>
        <p>
          If you cancel, we keep a share of the registration fee, depending on how long before the trip you cancel.
          Unless your quotation says otherwise, the same rules apply to group trips, custom trips, hotels and transport.
        </p>
        <CancellationTable />
      </>
    ),
  },
  {
    id: 'cancellation-by-us',
    heading: 'Cancellation by us',
    content: (
      <p>
        We may cancel a trip for any reason we think right, even without notice. If we do, every registered member gets
        a full refund.
      </p>
    ),
  },
  {
    id: 'changes-during-a-trip',
    heading: 'Changes during a trip',
    content: (
      <p>
        With bad weather, road closures (for example at Babusar Pass), landslides or traffic jams, our team may change
        the schedule during the trip. Safety comes first.
      </p>
    ),
  },
  {
    id: 'seats',
    heading: 'Seats',
    content: <p>The organisers assign the seats in the vehicles.</p>,
  },
  {
    id: 'conduct',
    heading: 'Conduct',
    content: (
      <ul className={LEGAL_LIST}>
        <li>
          Drugs are strictly forbidden: using, selling or carrying them. A member found with drugs is removed from the
          trip on the spot, with no refund.
        </li>
        <li>Violent behaviour, fights, and verbal or physical abuse are strictly forbidden.</li>
        <li>Rudeness to our organisers or team members is not allowed.</li>
        <li>
          Our team may leave a member who breaks these rules at that point of the trip, the matter can be reported to
          the police, and no money is returned.
        </li>
      </ul>
    ),
  },
  {
    id: 'care-for-nature',
    heading: 'Care for nature',
    content: (
      <p>
        Take extra care of the places we visit. Keep your rubbish (tins, bottles, wrappers) and dispose of it properly;
        never leave it on roads, at stops, or in rivers, lakes, streams or waterfalls.
      </p>
    ),
  },
  {
    id: 'belongings-and-accidents',
    heading: 'Belongings and accidents',
    content: (
      <ul className={LEGAL_LIST}>
        <li>We are not responsible for the theft, loss or damage of personal belongings during the trip.</li>
        <li>We are not responsible for accidents during the trip.</li>
      </ul>
    ),
  },
  {
    id: 'photos',
    heading: 'Photos',
    content: (
      <p>
        Our team may take group photos during the trip and post them on our Facebook and Instagram. If you do not want
        to appear, tell your guide.
      </p>
    ),
  },
  {
    id: 'website',
    heading: 'Use of this website',
    content: (
      <p>
        We keep this website up to date, but trips, prices and details may change. Photos show the places and may not
        match your exact hotel, room or vehicle.
      </p>
    ),
  },
  {
    id: 'law',
    heading: 'Law',
    content: <p>These terms follow the laws of Pakistan. Any dispute goes to the courts in Islamabad.</p>,
  },
]
