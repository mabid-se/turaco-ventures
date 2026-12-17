import { describe, expect, it } from 'vitest'

import { photoFile } from '@/test/handlers/photos'

import { checkPhotoFiles } from './photos'

const MB = 1024 * 1024

describe('checkPhotoFiles (spec M3-01 AC-3)', () => {
  it('keeps JPG, PNG and WebP files up to 5 MB', () => {
    const files = [
      photoFile('a.jpg'),
      photoFile('b.png', 10, 'image/png'),
      photoFile('c.webp', 10, 'image/webp'),
      photoFile('exactly-5mb.jpg', 5 * MB),
    ]

    expect(checkPhotoFiles(files, 20)).toEqual({ accepted: files, rejected: [] })
  })

  it('gives each broken rule its reason, and stops at the room left of 20', () => {
    const heic = photoFile('IMG_2041.heic', 10, 'image/heic')
    const big = photoFile('lake-panorama.jpg', 5 * MB + 1)
    const fits = photoFile('fits.jpg')
    const extra = photoFile('extra.jpg')

    expect(checkPhotoFiles([heic, big, fits, extra], 1)).toEqual({
      accepted: [fits],
      rejected: [
        { name: 'IMG_2041.heic', reason: 'Only JPG, PNG or WebP' },
        { name: 'lake-panorama.jpg', reason: 'Each photo must be 5 MB or less' },
        { name: 'extra.jpg', reason: 'Only 20 photos fit' },
      ],
    })
  })
})

describe('checkPhotoFiles with another limit (spec M7-15 AC-5)', () => {
  it('names the limit it was given, for the 10 photos inside a text', () => {
    expect(checkPhotoFiles([photoFile('lake.jpg')], 0, 10).rejected).toEqual([
      { name: 'lake.jpg', reason: 'Only 10 photos fit' },
    ])
  })
})
