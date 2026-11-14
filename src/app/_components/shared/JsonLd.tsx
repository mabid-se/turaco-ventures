import { serializeJsonLd } from '@/lib/json-ld'

/**
 * One schema.org block for search engines (spec M1-07 AC-7, AC-8). A plain script, not next/script: it is data, not
 * code. `serializeJsonLd` writes every `<` as \u003c, so text from the API cannot close the tag.
 */
const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
)

export default JsonLd
