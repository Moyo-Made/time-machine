import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PICTURES } from './pictures'
import { SOURCES } from './sources'

// Most archival images this project consults are in copyright and may be cited
// but not shown. A picture ships only if its source is cleared for display and
// it is listed in pictures.ts, or if it is the project's own render of the
// model. This test holds the folders to those lists.

const ROOT = join(import.meta.dirname, '..', '..')
const PICTURE = /\.(jpe?g|png|webp|gif|avif|bmp|tiff?|svg)$/i

const OWN = [
  'public/favicon.svg', // the game's own icon
  // Renders of the model, captioned as such, for the version without 3D.
  'src/stills/both-days.jpg',
  'src/stills/first-day.jpg',
  'src/stills/second-day.jpg',
]
const LICENSED = Object.values(PICTURES).map((picture) => `src/archive/${picture.file}`)

function pictures(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && PICTURE.test(entry.name))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort()
}

const SOUND = /\.(mp3|ogg|oga|wav|m4a|aac|flac|opus|webm|mid|midi)$/i

function sounds(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && SOUND.test(entry.name))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
}

/** Reads the frame header, which is where a JPEG keeps its size. */
function jpegSize(bytes: Buffer) {
  for (let at = 2; at < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const marker = bytes[at + 1]!
    if (marker >= 0xc0 && marker <= 0xc3) return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) }
  }
  return null
}

describe('what the build can display', () => {
  it('ships no picture other than the ones listed', () => {
    const shipped = [...pictures('src'), ...pictures('public')]
    expect(shipped.filter((file) => !OWN.includes(file) && !LICENSED.includes(file))).toEqual([])
    expect(OWN.filter((file) => !shipped.includes(file))).toEqual([])
  })

  it('shows archive pictures only where the source allows it, and credits them', () => {
    for (const id of Object.keys(PICTURES)) {
      const source = SOURCES.find((candidate) => candidate.id === id)
      expect(source, id).toBeDefined()
      expect(source!.mayDisplay, id).toBe(true)
      expect(['cc-by', 'cc-by-sa', 'public-domain'], id).toContain(source!.rights)
      expect(source!.attribution.trim(), id).not.toBe('')
      if (source!.rights !== 'public-domain') expect(source!.attribution, id).toContain('CC BY')
    }
  })

  it('gives each archive picture its true proportions', () => {
    for (const [id, { file, frame }] of Object.entries(PICTURES)) {
      const path = join(ROOT, 'src/archive', file)
      // A listed picture that has not been fetched yet is described in words instead.
      if (existsSync(path)) expect(jpegSize(readFileSync(path)), id).toEqual(frame)
    }
  })
})

describe('what the build can play', () => {
  // Every sound is made in code (src/audio/engine.ts). A recording would need
  // a source, a licence and a reason to believe it is of the place.
  it('ships no audio file at all', () => {
    expect([...sounds('src'), ...sounds('public')]).toEqual([])
  })
})
