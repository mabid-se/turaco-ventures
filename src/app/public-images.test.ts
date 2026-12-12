import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const IMAGES = path.resolve(__dirname, '../../public/images')
const MAX_BYTES = 500 * 1024
const MAX_WIDTH = 2560

const filesIn = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesIn(path.join(folder, entry.name)) : [path.join(folder, entry.name)],
  )

/** A JPEG's width, read from its frame header (SOF marker), or null when there is none. */
const jpegWidth = (bytes: Buffer) => {
  let at = 2
  while (at < bytes.length - 9) {
    if (bytes[at] !== 0xff) {
      at += 1
      continue
    }
    const marker = bytes[at + 1]!
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (isFrame) return bytes.readUInt16BE(at + 7)
    at += 2 + bytes.readUInt16BE(at + 2)
  }
  return null
}

const photos = filesIn(IMAGES).map((file) => ({ file: path.relative(IMAGES, file), bytes: readFileSync(file) }))

describe('the site photos in public/images (spec M7-02 AC-9)', () => {
  it('has only JPEG photos, so the width check below reads every one', () => {
    expect(photos.filter(({ file }) => !/\.jpe?g$/.test(file)).map(({ file }) => file)).toEqual([])
  })

  it('keeps every photo at 500 KB or less', () => {
    const tooBig = photos.filter(({ bytes }) => bytes.length > MAX_BYTES)
    expect(tooBig.map(({ file, bytes }) => `${file} ${Math.round(bytes.length / 1024)} KB`)).toEqual([])
  })

  it('keeps every photo at 2560 px wide or less', () => {
    const tooWide = photos.filter(({ bytes }) => (jpegWidth(bytes) ?? 0) > MAX_WIDTH)
    expect(tooWide.map(({ file, bytes }) => `${file} ${jpegWidth(bytes)} px`)).toEqual([])
  })
})
