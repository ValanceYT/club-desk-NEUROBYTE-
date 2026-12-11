/**
 * Date helpers for Club Desk.
 *
 * All task and event dates are date-only strings (YYYY-MM-DD). They are parsed
 * as UTC midnight for display, but comparisons use the ISO strings themselves so
 * a task due "today" never becomes overdue just because of a timezone offset.
 */

const DAY_MS = 86_400_000

/** Formats a Date as a local, date-only ISO string. */
export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Returns today's date in the organiser's local timezone. */
export function todayISO(reference = new Date()): string {
  return toISODate(reference)
}

/** Adds a number of days to a date-only ISO string. */
export function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/**
 * Parses YYYY-MM-DD at UTC midnight.
 * Using UTC prevents a browser in UTC-8 from rendering the previous day.
 */
export function parseISODate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`)
}

/** Number of whole calendar days from `from` to `to` (positive means future). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / DAY_MS)
}

/** True when a task's due date has passed and it is not done. */
export function isOverdue(dueDate: string, status: string, today = todayISO()): boolean {
  return status !== 'done' && dueDate < today
}

/** "Sat, 30 Jan 2027" — used on event cards and headers. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseISODate(iso))
}

/** "30 January 2027" — used where a more formal date reads better. */
export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseISODate(iso))
}

/** "30 Jan" — compact date for dense task rows. */
export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(parseISODate(iso))
}

/** "January 2027" — calendar and timeline headings. */
export function formatMonthYear(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? parseISODate(isoOrDate) : isoOrDate
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** "11 Dec, 4:30 pm" — notes and activity timestamps. */
export function formatTimestamp(isoTimestamp: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(isoTimestamp))
}

/** "9:00 AM" — event schedules. */
export function formatTime(time: string): string {
  const [hourText, minuteText] = time.split(':')
  const hour = Number(hourText)
  if (Number.isNaN(hour) || minuteText === undefined) return time
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minuteText} ${period}`
}

/** Friendly due-date copy that makes overdue and due-soon states obvious. */
export function formatDueLabel(dueDate: string, today = todayISO()): string {
  const difference = daysBetween(today, dueDate)
  if (difference < 0) {
    const days = Math.abs(difference)
    return `${days} ${days === 1 ? 'day' : 'days'} overdue`
  }
  if (difference === 0) return 'Due today'
  if (difference === 1) return 'Due tomorrow'
  if (difference <= 7) return `Due in ${difference} days`
  return `Due ${formatShortDate(dueDate)}`
}

/** Human-readable duration since a blocker was flagged. */
export function formatAge(isoTimestamp: string, reference = new Date()): string {
  const hours = Math.max(0, Math.floor((reference.getTime() - new Date(isoTimestamp).getTime()) / 3_600_000))
  if (hours < 24) {
    const value = Math.max(1, hours)
    return `${value} ${value === 1 ? 'hour' : 'hours'}`
  }
  const days = Math.floor(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

/** Greeting for the dashboard header, based on the organiser's local clock. */
export function getGreeting(reference = new Date()): string {
  const hour = reference.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export interface CalendarDay {
  /** YYYY-MM-DD for the cell. */
  iso: string
  /** Day number shown in the cell. */
  day: number
  /** False for leading/trailing days from adjacent months. */
  inMonth: boolean
}

/**
 * Builds a stable 6x7 calendar grid for a month, starting on Sunday.
 * Six weeks keeps the calendar height stable when navigating months.
 */
export function getCalendarDays(year: number, monthIndex: number): CalendarDay[] {
  const first = new Date(Date.UTC(year, monthIndex, 1))
  const start = new Date(first)
  start.setUTCDate(first.getUTCDate() - first.getUTCDay())

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setUTCDate(start.getUTCDate() + index)
    return {
      iso: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === monthIndex,
    }
  })
}

/** Groups date-only ISO strings by their `YYYY-MM` month key. */
export function groupByMonth<T>(items: T[], getDate: (item: T) => string): Array<[string, T[]]> {
  const buckets = new Map<string, T[]>()
  for (const item of items) {
    const key = getDate(item).slice(0, 7)
    const bucket = buckets.get(key) ?? []
    bucket.push(item)
    buckets.set(key, bucket)
  }
  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b))
}

/** Converts a month key (YYYY-MM) into a readable heading. */
export function monthKeyLabel(monthKey: string): string {
  return formatMonthYear(`${monthKey}-01`)
}
