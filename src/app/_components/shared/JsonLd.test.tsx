import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { getAllJsonLd } from '@/test/render'

import JsonLd from '@/app/_components/shared/JsonLd'

describe('JsonLd (spec M1-07 AC-7)', () => {
  it('renders one ld+json script with the data', () => {
    render(<JsonLd data={{ '@type': 'TouristTrip', name: 'Naran </script> trip' }} />)

    expect(getAllJsonLd()).toEqual([{ '@type': 'TouristTrip', name: 'Naran </script> trip' }])
  })

  it('escapes < so API text cannot close the script tag', () => {
    const { container } = render(<JsonLd data={{ name: '</script><b>bold</b>' }} />)

    expect(container.innerHTML).not.toContain('</script><b>')
    expect(container.innerHTML).toContain('\\u003c/script>')
  })
})
