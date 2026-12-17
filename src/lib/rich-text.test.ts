import { describe, expect, it } from 'vitest'

import {
  HIGHLIGHTS,
  TEXT_COLORS,
  countImages,
  plainText,
  prepareRichText,
  readableLength,
  richTextSchema,
} from './rich-text'

describe('readableLength (spec M7-15 AC-7, the API M7-11 count)', () => {
  it('counts the characters a reader sees, without tags', () => {
    expect(readableLength('<h2>Lakes</h2><p><strong>Big</strong> lakes</p>')).toBe(14)
  })

  it('counts an entity as one character', () => {
    expect(readableLength('<p>Fish &amp; chips &lt;3</p>')).toBe(15)
  })

  it('counts a photo as no text', () => {
    expect(readableLength('<img src="https://x.dev/a.jpg" alt="A lake">')).toBe(0)
  })
})

describe('countImages (spec M7-15 AC-5)', () => {
  it('counts the photos in the text', () => {
    expect(countImages('<p>a</p><img src="https://x/a.jpg"><img src="https://x/b.jpg">')).toBe(2)
  })
})

describe('plainText', () => {
  it('turns saved HTML into one line of plain text, for cards', () => {
    expect(plainText('<p>A <strong>roomy</strong> van.</p><ul><li>AC</li><li>Wi-Fi &amp; USB</li></ul>')).toBe(
      'A roomy van. AC Wi-Fi & USB',
    )
  })

  it('leaves old plain text as it is', () => {
    expect(plainText('A roomy van.')).toBe('A roomy van.')
  })
})

describe('prepareRichText (spec M7-15 AC-8, AC-9)', () => {
  it('lazy loads photos', () => {
    expect(prepareRichText('<img src="https://x/a.jpg" alt="A lake">')).toBe(
      '<img loading="lazy" decoding="async" src="https://x/a.jpg" alt="A lake">',
    )
  })

  it('wraps each table so it scrolls sideways on a phone', () => {
    expect(prepareRichText('<table><tbody><tr><td>1</td></tr></tbody></table>')).toBe(
      '<div class="rich-table"><table><tbody><tr><td>1</td></tr></tbody></table></div>',
    )
  })

  it('opens links in a new tab, even when the saved link does not say so', () => {
    expect(prepareRichText('<p><a href="https://x.dev">x</a></p>')).toBe(
      '<p><a target="_blank" rel="noopener noreferrer" href="https://x.dev">x</a></p>',
    )
    expect(prepareRichText('<p><a href="https://x.dev" target="_blank" rel="noopener noreferrer">x</a></p>')).toBe(
      '<p><a href="https://x.dev" target="_blank" rel="noopener noreferrer">x</a></p>',
    )
  })

  it('shows old plain text as escaped paragraphs, before the conversion has run', () => {
    expect(prepareRichText('Fish & chips\n\n<b>Lakes</b>')).toBe(
      '<p>Fish &amp; chips</p><p>&lt;b&gt;Lakes&lt;/b&gt;</p>',
    )
  })

  it('gives nothing for empty text', () => {
    expect(prepareRichText('  ')).toBe('')
  })
})

describe('richTextSchema (spec M7-15 AC-7)', () => {
  const schema = richTextSchema({ max: 10, required: 'Enter the description', tooLong: 'Too long' })

  it('counts readable characters against the limit, not the tags', () => {
    expect(schema.safeParse('<p><strong>0123456789</strong></p>').success).toBe(true)
    expect(schema.safeParse('<p>01234567890</p>').error?.issues[0]?.message).toBe('Too long')
  })

  it('refuses markup with no text and no photo as empty', () => {
    expect(schema.safeParse('<p></p>').error?.issues[0]?.message).toBe('Enter the description')
    expect(schema.safeParse('<img src="https://x/a.jpg" alt="">').success).toBe(true)
  })
})

describe('brand colors (spec M7-15 AC-3, API M7-11 list)', () => {
  it('names the text colors and highlights by brand name, with the classes the API keeps', () => {
    expect(TEXT_COLORS.map(({ name, className }) => [name, className])).toEqual([
      ['Default', null],
      ['Ocean', 'text-info'],
      ['Pine', 'text-success'],
      ['Chilli', 'text-destructive'],
      ['Muted', 'text-muted-foreground'],
    ])
    expect(HIGHLIGHTS.map(({ name, className }) => [name, className])).toEqual([
      ['None', null],
      ['Amber', 'bg-primary/30'],
      ['Pine', 'bg-success/20'],
      ['Ocean', 'bg-info/20'],
      ['Glacier', 'bg-accent'],
    ])
  })
})

describe('the four form rules use the readable count (spec M7-15 AC-7)', () => {
  // Nearly the limit in readable characters, inside markup many times longer.
  const heavy = (max: number) => `<p>${'<strong>a</strong>'.repeat(max - 10)}</p>`

  it('destination, trip, vehicle and day', async () => {
    const { destinationSchema } = await import('./destination-form')
    const { tripSchema } = await import('./trip-form')
    const { vehicleSchema } = await import('./vehicles')
    const { daySchema } = await import('./trip-content')
    const cases = [
      [destinationSchema.shape.description, 10_000],
      [tripSchema.shape.description, 10_000],
      [vehicleSchema.shape.description, 1_000],
      [daySchema.shape.details, 5_000],
    ] as const
    for (const [rule, max] of cases) {
      expect(rule.safeParse(heavy(max)).success).toBe(true)
      expect(rule.safeParse(`<p>${'a'.repeat(max + 1)}</p>`).success).toBe(false)
      expect(rule.safeParse('<p></p>').success).toBe(false)
    }
  })
})
