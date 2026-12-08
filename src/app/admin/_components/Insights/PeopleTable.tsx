import { type InsightsAnswer, insightsLeadsLink, rateLabel } from '@/lib/insights'
import { initialsOf } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'

type Person = InsightsAnswer['people'][number]
type Counts = Pick<Person, 'handled' | 'confirmed' | 'successRate' | 'quotationsSent' | 'quotationsAccepted'>

const COLUMNS = ['Handled', 'Confirmed', 'Success rate', 'Quotations sent', 'Accepted']

/**
 * The super admin's and admins' "People" table (spec M4-08 AC-4, AC-6; mockup `m4-06`): each person with their
 * picture or initials, a link to their leads, then the Team row. Scrolls sideways on phones.
 */
const PeopleTable = ({ answer }: { answer: InsightsAnswer }) => (
  <section aria-labelledby="people-title" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
    <h3 id="people-title" className="font-sans text-base font-semibold">
      People
    </h3>
    <p className="text-sm text-muted-foreground">
      Leads count for the person they are assigned to now. The team total also counts leads not assigned to anyone.
    </p>
    <div className="mt-3 overflow-x-auto">
      <table aria-labelledby="people-title" className="w-full min-w-xl text-sm">
        <thead>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="py-2 pr-4 text-left font-semibold">
              Person
            </th>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="py-2 pr-4 text-right font-semibold last:pr-0">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {answer.people.map((person) => (
            <tr key={person.userId} className="border-t">
              <th scope="row" className="py-2.5 pr-4 text-left font-normal">
                <Link
                  href={insightsLeadsLink(answer.period, { assignee: person.userId })}
                  className="inline-flex min-h-11 items-center gap-3 font-semibold hover:underline"
                >
                  <Picture person={person} />
                  {person.name}
                </Link>
              </th>
              <CountCells counts={person} />
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 font-semibold">
            <th scope="row" className="py-2.5 pr-4 text-left">
              Team
            </th>
            <CountCells counts={answer.team} />
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
)

const CountCells = ({ counts }: { counts: Counts }) => (
  <>
    {[
      counts.handled,
      counts.confirmed,
      rateLabel(counts.successRate),
      counts.quotationsSent,
      counts.quotationsAccepted,
    ].map((value, index) => (
      <td key={COLUMNS[index]} className="py-2.5 pr-4 text-right tabular-nums last:pr-0">
        {value}
      </td>
    ))}
  </>
)

const Picture = ({ person }: { person: Person }) => {
  if (person.image) {
    return (
      <Image
        src={person.image}
        alt=""
        width={32}
        height={32}
        unoptimized
        className="size-8 rounded-full object-cover"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
    >
      {initialsOf(person.name)}
    </span>
  )
}

export default PeopleTable
