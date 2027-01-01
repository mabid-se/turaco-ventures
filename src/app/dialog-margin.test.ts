// @vitest-environment node
import { parts, relative, SOURCE_FILES } from '@/test/tailwind-sources'
import { PICKER_DIALOG, SHEET_DIALOG } from '@/lib/utils'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/*
  Spec M9-06 AC-8: every dialog keeps a gap from the screen edges. The shared DialogContent and AlertDialogContent give
  the side gap (16 px on phones, 24 px from 640 px); this test finds a dialog that takes it away, or that has no height
  limit. Side panels (SheetContent) touch the edges by design, so each one must be listed.
*/

/** Dialogs and panels that touch the edges on purpose, with the reason. Each entry must still be needed. */
const ALLOWED: Record<string, string> = {
  'src/app/_components/shared/PhotoViewer.tsx': 'photo viewer, full screen',
  'src/app/admin/trip-runs/[id]/_components/ReceiptViewer.tsx': 'receipt viewer, full screen',
  'src/app/_components/layout/AdminShell/AdminMobileMenu.tsx': 'admin menu on phones',
  'src/app/_components/layout/SiteHeader/MobileMenu.tsx': 'website menu on phones',
  'src/app/admin/_components/FormPage/FormSection.tsx': 'form section, full screen below 1280 px',
  'src/app/admin/bookings/_components/BookingRequestSheet.tsx': 'booking request, side panel',
  'src/app/admin/reviews/_components/ReviewSheet.tsx': 'review, side panel',
  'src/app/admin/gallery/_components/FileSheet.tsx': 'gallery file, side panel',
  'src/app/admin/_components/GalleryPicker/PickerHost.tsx':
    'PickerDialogContent takes its classes from each dialog that uses it; those tags are checked here',
}

/** Utilities that take a dialog to a side edge, at any screen size. */
const TOUCHES_SIDE =
  /^(?:-?(?:inset|inset-x|left|right|start|end)-(?:0|px)|w-(?:full|screen|dvw|svw|lvw)|-m[xlrse]?-.+)$/

/** What is wrong with the classes of one dialog. */
function problems(classes: string): string[] {
  const all = classes.split(/\s+/).filter(Boolean)
  const utilities = all.map((className) => parts(className).utility)
  const found = all.filter((className) => TOUCHES_SIDE.test(parts(className).utility))
  const isLimited =
    utilities.some((utility) => utility.startsWith('max-h-viewport-')) ||
    (all.some((className) => /^top-\d/.test(className)) && all.some((className) => /^bottom-\d/.test(className)))
  return isLimited ? found : [...found, 'no height limit (max-h-viewport-lg)']
}

type Tag = { file: string; name: string; classes: string | null }

const SHARED: Record<string, string> = { SHEET_DIALOG, PICKER_DIALOG }

/** Each dialog's opening tag with its classes: a plain string, a shared constant, or null when this test cannot read them. */
function tagsIn(source: string, file: string): Tag[] {
  return [...source.matchAll(/<(DialogContent|PickerDialogContent|AlertDialogContent|SheetContent)\b/g)].map(
    (match) => {
      const rest = source.slice(match.index)
      const className = /\bclassName=(?:"([^"]*)"|\{(SHEET_DIALOG|PICKER_DIALOG)\}|\{cn\(\s*'([^']*)')/.exec(rest)
      // The next tag starts after "<": classes found past it belong to a child, not to this dialog.
      const isOwn = className && !/<[A-Za-z]/.test(rest.slice(1, className.index))
      const classes = className?.[2] ? SHARED[className[2]]! : (className?.[1] ?? className?.[3] ?? null)
      return { file, name: match[1] ?? '', classes: isOwn ? classes : null }
    },
  )
}

const files = SOURCE_FILES.filter((file) => file.endsWith('.tsx')).map((file) => ({
  file: relative(file),
  source: readFileSync(file, 'utf8'),
}))
const tags = files.flatMap(({ file, source }) => tagsIn(source, file))

const violationsOf = ({ name, classes }: Tag): string[] => {
  if (name === 'SheetContent') return ['a side panel touches the edges']
  // ConfirmDialog passes no classes: its gap and height are in AlertDialogContent (ConfirmDialog.test.tsx).
  if (name === 'AlertDialogContent' && classes === null) return []
  if (classes === null) return ['classes missing or not readable here']
  return problems(classes)
}
const violations = tags.flatMap((tag) => violationsOf(tag).map((problem) => ({ file: tag.file, problem })))

describe('Dialog margin (spec M9-06 AC-8)', () => {
  it('finds the dialogs', () => {
    expect(tags.length).toBeGreaterThan(30)
  })

  it('no dialog touches the screen edges, except the listed ones', () => {
    const left = violations.filter(({ file }) => !(file in ALLOWED)).map(({ file, problem }) => `${file}: ${problem}`)
    expect(left).toEqual([])
  })

  it('every exception is still needed', () => {
    const used = new Set(violations.map(({ file }) => file))
    expect(Object.keys(ALLOWED).filter((file) => !used.has(file))).toEqual([])
  })

  it('dialogs are built on the shared primitives, so none escapes this test', () => {
    const raw = files.filter(
      ({ file, source }) =>
        !file.startsWith('src/app/_components/ui/') &&
        /import[^;]*\b(?:Alert)?Dialog\b[^;]*from ['"](?:radix-ui|@radix-ui)/.test(source),
    )
    expect(raw.map(({ file }) => file)).toEqual([])
  })

  it('keeps the gap when "Choose from gallery" takes a dialog\'s place (spec M9-04)', () => {
    expect(problems(PICKER_DIALOG)).toEqual([])
  })

  it('knows a dialog that touches the edges from one that does not', () => {
    expect(problems('inset-x-0 bottom-0 max-h-viewport-lg')).toEqual(['inset-x-0'])
    expect(problems('max-h-viewport-lg sm:w-full')).toEqual(['sm:w-full'])
    expect(problems('gap-0 p-0')).toEqual(['no height limit (max-h-viewport-lg)'])
    expect(problems('max-h-viewport-lg gap-0 p-0 sm:max-w-lg')).toEqual([])
    expect(problems('top-4 bottom-4 max-w-3xl')).toEqual([])
  })
})
