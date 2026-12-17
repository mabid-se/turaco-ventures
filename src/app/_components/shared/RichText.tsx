import { prepareRichText } from '@/lib/rich-text'
import { cn } from '@/lib/utils'

type RichTextProps = { html: string; className?: string }

/**
 * A description written in the admin text editor, shown on a page (spec M7-15 AC-8). The HTML is the API's cleaned
 * value (API M7-11 allows only safe tags and classes), so it is shown as it is; no editor code reaches the page.
 */
const RichText = ({ html, className }: RichTextProps) => (
  <div className={cn('rich-text', className)} dangerouslySetInnerHTML={{ __html: prepareRichText(html) }} />
)

export default RichText
