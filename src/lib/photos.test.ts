import { describe, expect, it } from 'vitest'

import { photoFile } from '@/test/handlers/photos'

import { checkGalleryFiles, checkPhotoFiles, photoKey } from './photos'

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

describe('checkGalleryFiles (spec M9-04 AC-3)', () => {
  const video = (name: string, bytes: number) => {
    const file = photoFile(name, 1, 'video/mp4')
    Object.defineProperty(file, 'size', { value: bytes })
    return file
  }

  it('keeps photos up to 5 MB and MP4 videos up to 50 MB', () => {
    const files = [photoFile('lake.jpg', 5 * MB), video('passu.mp4', 50 * MB)]

    expect(checkGalleryFiles(files, 20)).toEqual({ accepted: files, rejected: [] })
  })

  it('names each refused file with its reason, and takes 20 files at once', () => {
    const files = [
      photoFile('IMG_2041.heic', 10, 'image/heic'),
      photoFile('lake-panorama.jpg', 5 * MB + 1),
      video('drone-full.mp4', 50 * MB + 1),
      photoFile('fits.jpg'),
      photoFile('extra.jpg'),
    ]

    expect(checkGalleryFiles(files, 1).rejected).toEqual([
      { name: 'IMG_2041.heic', reason: 'Only JPG, PNG, WebP or MP4' },
      { name: 'lake-panorama.jpg', reason: 'Each photo must be 5 MB or less' },
      { name: 'drone-full.mp4', reason: 'Each video must be 50 MB or less' },
      { name: 'extra.jpg', reason: 'Only 20 files at once' },
    ])
  })
})

describe('photoKey (spec M9-04 AC-9)', () => {
  it('is the same for one file under two hosts, written with or without codes', () => {
    expect(photoKey('https://old.example.com/trip/2026/my%20lake.jpg')).toBe(
      photoKey('https://new.example.com/trip/2026/my lake.jpg'),
    )
    expect(photoKey('not an address')).toBe('not an address')
  })
})
