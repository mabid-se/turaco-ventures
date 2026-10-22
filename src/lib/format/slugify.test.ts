import { describe, expect, it } from 'vitest'
import { slugify } from './slugify'

describe('slugify', () => {
  it('lowercases words and joins them with hyphens', () => {
    expect(slugify('Lahore City')).toBe('lahore-city')
  })

  it('trims outer whitespace', () => {
    expect(slugify('  Hunza Valley  ')).toBe('hunza-valley')
  })

  it('removes punctuation and collapses repeated separators', () => {
    expect(slugify('Skardu, Gilgit-Baltistan!')).toBe('skardu-gilgit-baltistan')
    expect(slugify('Murree -- Mall Road')).toBe('murree-mall-road')
  })

  it('converts underscores to hyphens', () => {
    expect(slugify('hello_world')).toBe('hello-world')
  })

  it('normalizes Latin diacritics to ascii letters', () => {
    expect(slugify('Café Ünit')).toBe('cafe-unit')
  })

  it('removes non-ascii characters after diacritic normalization', () => {
    expect(slugify('Lahore لاہور')).toBe('lahore')
  })

  it('returns an empty string when no ascii slug characters remain', () => {
    expect(slugify('لاہور')).toBe('')
  })
})
