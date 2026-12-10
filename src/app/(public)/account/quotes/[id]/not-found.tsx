import { FileX } from 'lucide-react'

import AccountBand from '../../_components/AccountBand'
import AllQuotesLink from '../_components/AllQuotesLink'

/** Not theirs, a draft, unknown or a bad id (spec M5-02 AC-10): one message for all. Next sends 404. */
const MyQuoteNotFound = () => (
  <>
    <AccountBand title="My quotes" intro="Quotations we prepared for you. Open one for the details or the PDF." />
    <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
      <section
        aria-labelledby="missing-title"
        className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none sm:p-10 starting:opacity-0"
      >
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
          <FileX className="size-7" aria-hidden="true" />
        </span>
        <h2 id="missing-title" className="mt-5 text-h3">
          Quote not found
        </h2>
        <p className="mt-2 text-muted-foreground">
          This quotation is not in your account. It may belong to another account, or the link is old.
        </p>
        <AllQuotesLink variant="outline" className="mt-6" />
      </section>
    </div>
  </>
)

export default MyQuoteNotFound
