import { detailBlocks } from '@/lib/quotation-plan'

/** A quotation day's plain-text details (spec M9-10 AC-4, AC-9): lines as paragraphs, "- " lines as a bullet list. */
const PlainDetails = ({ text, className }: { text: string; className?: string }) => {
  const blocks = detailBlocks(text)
  if (blocks.length === 0) return null
  return (
    <div className={className}>
      <div className="grid gap-2 wrap-break-word">
        {blocks.map((block, index) => {
          if (block.kind === 'text') return <p key={index}>{block.lines[0]}</p>
          return (
            <ul key={index} className="grid list-disc gap-1 pl-5">
              {block.lines.map((line, at) => (
                <li key={at}>{line}</li>
              ))}
            </ul>
          )
        })}
      </div>
    </div>
  )
}

export default PlainDetails
