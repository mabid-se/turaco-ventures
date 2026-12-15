// The owner's figures (spec M1-08 AC-9, December 16th, 2026). Destinations counts the places the listed trips cover.
// Update the values here when they change.
const FIGURES = [
  { label: 'Founded in April', value: '2018' },
  { label: 'Trips run', value: '235' },
  { label: 'Travellers', value: '7,380' },
  { label: 'Destinations', value: '14' },
]

/** "Turaco Ventures in numbers" (spec M1-08 AC-9, mockup m1-11): four figures on a sand band, after "Our story". */
const AboutFigures = () => (
  <section aria-labelledby="figures-title" className="border-y bg-muted">
    <div className="mx-auto w-full max-w-page px-gutter py-12">
      <h2 id="figures-title" className="text-h3">
        Turaco Ventures in numbers
      </h2>
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {FIGURES.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse gap-1 border-l-2 border-primary pl-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-heading text-4xl font-bold tabular-nums sm:text-5xl">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
)

export default AboutFigures
