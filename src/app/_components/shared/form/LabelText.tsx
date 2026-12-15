const OPTIONAL = ' (optional)'

/**
 * A form label or legend with "(optional)" in muted regular type, as every mockup shows it (spec M1-08 AC-2).
 * Screen readers still read the whole label, for example "Email (optional)".
 */
const LabelText = ({ text }: { text: string }) => {
  if (!text.endsWith(OPTIONAL)) return <>{text}</>

  return (
    <>
      {text.slice(0, -OPTIONAL.length)} <span className="font-normal text-muted-foreground">(optional)</span>
    </>
  )
}

export default LabelText
