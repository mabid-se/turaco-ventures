const PKR_FORMATTER = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
})

export function formatPKR(value: number): string {
  if (!Number.isFinite(value)) return 'N/A'

  const rounded = Math.round(Math.abs(value))
  const formatted = PKR_FORMATTER.format(rounded)

  return value < 0 && rounded !== 0 ? `- PKR ${formatted}` : `PKR ${formatted}`
}
