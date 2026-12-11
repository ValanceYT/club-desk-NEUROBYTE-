/**
 * Date utility tests.
 * Date-only strings are the app's contract, so these tests pin boundary
 * behaviour (month/year rollover, leap day, overdue "today") rather than
 * implementation details.
 */
import { describe, expect, it } from 'vitest'
import {
  addDaysISO,
  daysBetween,
  formatDueLabel,
  formatTime,
  getCalendarDays,
  groupByMonth,
  isOverdue,
  monthKeyLabel,
  parseISODate,
} from './date'

describe('addDaysISO', () => {
  it('crosses month and year boundaries', () => {
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysISO('2026-01-01', -1)).toBe('2025-12-31')
  })

  it('handles leap days', () => {
    expect(addDaysISO('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDaysISO('2026-02-28', 1)).toBe('2026-03-01')
  })
})

describe('daysBetween', () => {
  it('returns positive for future and negative for past', () => {
    expect(daysBetween('2026-12-11', '2026-12-14')).toBe(3)
    expect(daysBetween('2026-12-11', '2026-12-09')).toBe(-2)
    expect(daysBetween('2026-12-11', '2026-12-11')).toBe(0)
  })
})

describe('isOverdue', () => {
  it('does not mark a task due today as overdue', () => {
    expect(isOverdue('2026-12-11', 'todo', '2026-12-11')).toBe(false)
  })

  it('marks unfinished past work overdue', () => {
    expect(isOverdue('2026-12-10', 'in_progress', '2026-12-11')).toBe(true)
    expect(isOverdue('2026-12-10', 'blocked', '2026-12-11')).toBe(true)
  })

  it('never marks done work overdue', () => {
    expect(isOverdue('2026-12-01', 'done', '2026-12-11')).toBe(false)
  })
})

describe('formatDueLabel', () => {
  const today = '2026-12-11'

  it('describes today, tomorrow, and overdue work', () => {
    expect(formatDueLabel(today, today)).toBe('Due today')
    expect(formatDueLabel('2026-12-12', today)).toBe('Due tomorrow')
    expect(formatDueLabel('2026-12-09', today)).toBe('2 days overdue')
    expect(formatDueLabel('2026-12-10', today)).toBe('1 day overdue')
  })

  it('uses a concrete date beyond the next week', () => {
    expect(formatDueLabel('2026-12-15', today)).toBe('Due in 4 days')
    expect(formatDueLabel('2027-01-20', today)).toBe('Due 20 Jan')
  })
})

describe('calendar helpers', () => {
  it('builds a stable six-week grid starting on Sunday', () => {
    const days = getCalendarDays(2026, 11)
    expect(days).toHaveLength(42)
    expect(days[0].iso).toBe('2026-11-29')
    expect(days[0].inMonth).toBe(false)
    expect(days.find((day) => day.iso === '2026-12-01')?.inMonth).toBe(true)
    expect(days.filter((day) => day.inMonth)).toHaveLength(31)
  })

  it('groups items by month in chronological order', () => {
    const grouped = groupByMonth(
      [
        { date: '2027-02-04', name: 'later' },
        { date: '2026-12-11', name: 'now' },
        { date: '2026-12-20', name: 'same month' },
      ],
      (item) => item.date,
    )
    expect(grouped.map(([month]) => month)).toEqual(['2026-12', '2027-02'])
    expect(grouped[0][1]).toHaveLength(2)
    expect(monthKeyLabel('2027-02')).toBe('February 2027')
  })
})

describe('formatTime', () => {
  it('converts 24-hour times to a friendly 12-hour label', () => {
    expect(formatTime('09:00')).toBe('9:00 AM')
    expect(formatTime('13:30')).toBe('1:30 PM')
    expect(formatTime('00:05')).toBe('12:05 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
  })

  it('returns malformed input unchanged instead of crashing', () => {
    expect(formatTime('not-a-time')).toBe('not-a-time')
  })
})

describe('parseISODate', () => {
  it('parses at UTC midnight so the displayed day is stable', () => {
    expect(parseISODate('2026-12-11').toISOString()).toBe('2026-12-11T00:00:00.000Z')
  })
})
