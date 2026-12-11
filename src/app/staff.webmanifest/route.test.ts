import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { GET } from './route'

/** A PNG's width and height, read from its header. */
function pngSize(src: string) {
  const file = readFileSync(path.join(process.cwd(), 'public', src))
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`
}

describe('/staff.webmanifest (spec M6-07 AC-1)', () => {
  it('describes the installable staff app', async () => {
    const response = GET()

    expect(response.headers.get('content-type')).toBe('application/manifest+json')
    expect(await response.json()).toEqual({
      name: 'Turaco Ventures',
      short_name: 'Turaco',
      description: 'Trip runs, expenses and payments for the Turaco Ventures team.',
      id: '/admin/trip-runs',
      start_url: '/admin/trip-runs',
      scope: '/',
      display: 'standalone',
      theme_color: '#faf6ee',
      background_color: '#faf6ee',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    })
  })

  it('points at icon files of the size it names', async () => {
    const { icons } = (await GET().json()) as { icons: { src: string; sizes: string }[] }

    expect(icons.map((icon) => pngSize(icon.src))).toEqual(icons.map((icon) => icon.sizes))
  })
})
