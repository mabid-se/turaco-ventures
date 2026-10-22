import { describe, expect, it } from 'vitest'
import { formatPKR } from './formatPKR'

describe('formatPKR', () => {
  it('formats a whole rupee value with the PKR prefix and separators', () => {
    expect(formatPKR(12500)).toBe('PKR 12,500')
  })

  it('formats zero as PKR 0', () => {
    expect(formatPKR(0)).toBe('PKR 0')
  })

  it('formats a large value with separators', () => {
    expect(formatPKR(1250000)).toBe('PKR 1,250,000')
  })

  it('rounds decimal inputs to the nearest whole rupee', () => {
    expect(formatPKR(12500.4)).toBe('PKR 12,500')
    expect(formatPKR(12500.5)).toBe('PKR 12,501')
  })

  it('formats a negative value in the profit display format', () => {
    expect(formatPKR(-1500)).toBe('- PKR 1,500')
  })

  it('rounds negative decimal inputs before formatting', () => {
    expect(formatPKR(-1500.5)).toBe('- PKR 1,501')
  })

  it('returns N/A for a non-finite value', () => {
    expect(formatPKR(Number.NaN)).toBe('N/A')
    expect(formatPKR(Number.POSITIVE_INFINITY)).toBe('N/A')
  })
})
