import type { components } from '@/lib/api/generated/schema'
import { formatMeals } from '@/lib/trips'
import { countLabel } from '@/lib/utils'

/*
  A quotation's plan (spec M9-10): the title, the people, the days and the included and not included lines, as the form
  holds them and as the API takes them. A day's details are plain text; a line starting with "- " is a bullet.
*/

type Schemas = components['schemas']
type PlanFields = 'title' | 'departureCity' | 'adults' | 'children' | 'startsNightBefore' | 'days' | 'inclusions'
type SavedPlan = Pick<Schemas['QuotationDetailDto'], PlanFields>
export type TripPlan = Schemas['TripQuotationPlanDto']
export type PlanDay = Schemas['QuotationDayDto']

/** The API's limits (spec M9-10 Form rules). */
export const MAX_PLAN_DAYS = 31
export const MAX_PLAN_LINES = 40

export type DayInput = Pick<PlanDay, 'title' | 'details' | 'meals'> & { overnightPlace: string; travelTime: string }

export type PlanInput = {
  title: string
  departureCity: string
  adults: string
  children: string
  /** The first day is Day 0. */
  startsNightBefore: boolean
  days: DayInput[]
  included: string[]
  excluded: string[]
}

export const EMPTY_PLAN: PlanInput = {
  ...{ title: '', departureCity: '', adults: '', children: '', startsNightBefore: false },
  ...{ days: [], included: [], excluded: [] },
}

export const newDay = (): DayInput => ({ title: '', details: '', meals: [], overnightPlace: '', travelTime: '' })

const dayInputOf = (day: PlanDay): DayInput => ({
  title: day.title,
  details: day.details,
  meals: [...day.meals],
  overnightPlace: day.overnightPlace ?? '',
  travelTime: day.travelTime ?? '',
})

/** One of the two lists, in order. */
export const linesOf = (inclusions: TripPlan['inclusions'], kind: TripPlan['inclusions'][number]['kind']) =>
  inclusions.filter((line) => line.kind === kind).map((line) => line.text)

/** A trip copied into the form (AC-2): everything but the people. */
export const planFromTrip = (plan: TripPlan): Omit<PlanInput, 'adults' | 'children'> => ({
  title: plan.title,
  departureCity: plan.departureCity ?? '',
  startsNightBefore: plan.startsNightBefore,
  days: plan.days.map(dayInputOf),
  included: linesOf(plan.inclusions, 'included'),
  excluded: linesOf(plan.inclusions, 'excluded'),
})

/** A saved quotation's plan in the form (AC-5). */
export const planFromQuotation = (saved: SavedPlan): PlanInput => ({
  ...planFromTrip({ ...saved, title: saved.title ?? '' }),
  adults: saved.adults === null ? '' : String(saved.adults),
  children: saved.children === null ? '' : String(saved.children),
})

/** A whole number from what was typed ("7,500" is 7500), or undefined. */
export function wholeOf(value: string): number | undefined {
  const digits = value.replace(/[,\s]/g, '')
  return /^\d+$/.test(digits) ? Number(digits) : undefined
}

/** The filled lines as the API takes them, included first. */
const inclusionsOf = ({ included, excluded }: PlanInput) =>
  [
    ...included.map((text) => ({ kind: 'included' as const, text: text.trim() })),
    ...excluded.map((text) => ({ kind: 'excluded' as const, text: text.trim() })),
  ].filter((line) => line.text)

export type LineField = `included.${number}` | `excluded.${number}`

/** Each sent line's place in the form, in the order `inclusionsOf` sends them. */
export const lineFieldsOf = (plan: Pick<PlanInput, 'included' | 'excluded'>): LineField[] =>
  (['included', 'excluded'] as const).flatMap((list) =>
    plan[list].flatMap((text, index) => (text.trim() ? [`${list}.${index}` as const] : [])),
  )

/** The whole plan as the API takes it: `null` or an empty list where nothing is written. */
function planBody(plan: PlanInput) {
  const adults = wholeOf(plan.adults) ?? null
  return {
    title: plan.title.trim() || null,
    departureCity: plan.departureCity.trim() || null,
    adults,
    // 0 children without the adults says nothing, so it counts as cleared.
    children: adults === null ? null : (wholeOf(plan.children) ?? null),
    startsNightBefore: plan.startsNightBefore,
    days: plan.days.map((day) => ({
      title: day.title.trim(),
      details: day.details.trim(),
      meals: day.meals,
      overnightPlace: day.overnightPlace.trim() || null,
      travelTime: day.travelTime.trim() || null,
    })),
    inclusions: inclusionsOf(plan),
  }
}

type PlanBody = Partial<ReturnType<typeof planBody>>

/** A new quotation's plan: only what is written, so a quotation without a plan is sent as before (AC-1). */
export const newPlanBody = (plan: PlanInput): PlanBody =>
  Object.fromEntries(
    Object.entries(planBody(plan)).filter(([, value]) =>
      Array.isArray(value) ? value.length > 0 : value || value === 0,
    ),
  )

/** A draft's changed plan fields; an emptied one is sent as `null` or an empty list (AC-5). */
export function planChanges(plan: PlanInput, initial: PlanInput): PlanBody {
  const before = planBody(initial)
  return Object.fromEntries(
    Object.entries(planBody(plan)).filter(
      ([field, value]) => JSON.stringify(value) !== JSON.stringify(before[field as keyof typeof before]),
    ),
  )
}

/** Whether a copied trip would replace something (AC-3); the people stay, so they do not count. */
export const hasPlanContent = (plan: PlanInput) =>
  Boolean(plan.title.trim() || plan.departureCity.trim() || plan.days.length > 0 || inclusionsOf(plan).length > 0)

/** The closed step: "5 days · 9 lines", else the title or the city, else "No plan yet" (mockup m4-03). */
export function planSummary(plan: PlanInput) {
  const lines = inclusionsOf(plan).length
  const counts = [plan.days.length > 0 && countLabel(plan.days.length, 'day'), lines > 0 && countLabel(lines, 'line')]
  return counts.filter(Boolean).join(' · ') || plan.title.trim() || plan.departureCity.trim() || 'No plan yet'
}

/** "Night in Naran · Dinner · About 9 hours"; empty when nothing is written. */
export const dayFactsLine = (day: {
  meals: PlanDay['meals']
  overnightPlace: string | null
  travelTime: string | null
}) =>
  [
    day.overnightPlace?.trim() && `Night in ${day.overnightPlace.trim()}`,
    formatMeals(day.meals),
    day.travelTime?.trim(),
  ]
    .filter(Boolean)
    .join(' · ')

export type DetailBlock = { kind: 'text' | 'bullets'; lines: string[] }

/** A day's details as paragraphs and bullet lists, in the order they are written (AC-4). */
export function detailBlocks(details: string): DetailBlock[] {
  const blocks: DetailBlock[] = []
  for (const line of details.split(/\r?\n/).map((text) => text.trim())) {
    if (!line) continue
    const isBullet = line.startsWith('- ')
    const last = blocks.at(-1)
    if (isBullet && last?.kind === 'bullets') last.lines.push(line.slice(2).trim())
    else if (isBullet) blocks.push({ kind: 'bullets', lines: [line.slice(2).trim()] })
    else blocks.push({ kind: 'text', lines: [line] })
  }
  return blocks
}
