/**
 * Month calendar for the Events hub.
 * Desktop renders a stable six-week grid; mobile switches to a month agenda so
 * event titles remain readable at 390px without horizontal overflow.
 */
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ClubEvent, Task } from '../../types'
import { EVENT_CATEGORY_META } from '../../types'
import {
  formatDate,
  formatMonthYear,
  formatTime,
  getCalendarDays,
  todayISO,
} from '../../lib/date'
import { summarizeEvent } from '../../lib/metrics'
import { cn } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { CategoryTag } from '../../components/ui/Badge'
import { ProgressBar } from '../../components/ui/Progress'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function EventsCalendar({ events, tasks }: { events: ClubEvent[]; tasks: Task[] }) {
  const today = todayISO()
  const initial = new Date(`${today}T00:00:00.000Z`)
  const [cursor, setCursor] = useState({ year: initial.getUTCFullYear(), month: initial.getUTCMonth() })

  const days = useMemo(() => getCalendarDays(cursor.year, cursor.month), [cursor])
  const eventsByDay = useMemo(() => {
    const map = new Map<string, ClubEvent[]>()
    for (const event of events) {
      const bucket = map.get(event.date) ?? []
      bucket.push(event)
      map.set(event.date, bucket)
    }
    return map
  }, [events])
  const monthEvents = useMemo(
    () => events.filter((event) => event.date.startsWith(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`)),
    [events, cursor],
  )

  function shift(delta: number) {
    const next = new Date(Date.UTC(cursor.year, cursor.month + delta, 1))
    setCursor({ year: next.getUTCFullYear(), month: next.getUTCMonth() })
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em]">
          {formatMonthYear(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-01`)}
        </h2>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon-sm" onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const now = new Date(`${today}T00:00:00.000Z`)
              setCursor({ year: now.getUTCFullYear(), month: now.getUTCMonth() })
            }}
          >
            Today
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Desktop month grid */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-7 border-b border-hairline bg-surface-secondary">
          {WEEKDAYS.map((day) => (
            <div key={day} className="px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const dayEvents = eventsByDay.get(day.iso) ?? []
            const isToday = day.iso === today
            return (
              <div
                key={day.iso}
                className={cn(
                  'min-h-[96px] min-w-0 border-b border-r border-hairline p-1.5 last:border-r-0',
                  !day.inMonth && 'bg-surface-secondary/60',
                )}
              >
                <div className="mb-1 flex justify-end">
                  <span
                    className={cn(
                      'tnum flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-medium',
                      isToday ? 'bg-accent text-white' : day.inMonth ? 'text-muted' : 'text-faint/60',
                    )}
                  >
                    {day.day}
                  </span>
                </div>
                <div className="grid gap-1">
                  {dayEvents.slice(0, 2).map((event) => {
                    const meta = EVENT_CATEGORY_META[event.category]
                    return (
                      <Link
                        key={event.id}
                        to={`/events/${event.id}`}
                        className={cn(
                          'flex min-w-0 items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium leading-[1.25] transition hover:brightness-[0.98]',
                          meta.softClass,
                          meta.textClass,
                        )}
                        title={event.title}
                      >
                        <span className={cn('h-1 w-1 shrink-0 rounded-full', meta.dotClass)} aria-hidden="true" />
                        <span className="truncate">{event.title}</span>
                      </Link>
                    )
                  })}
                  {dayEvents.length > 2 ? (
                    <span className="px-1.5 text-[9px] text-faint">+{dayEvents.length - 2} more</span>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile agenda for the selected month */}
      <div className="sm:hidden">
        {monthEvents.length > 0 ? (
          <div className="divide-y divide-hairline">
            {monthEvents.map((event) => {
              const summary = summarizeEvent(event, tasks, today)
              return (
                <Link key={event.id} to={`/events/${event.id}`} className="block px-4 py-3.5 active:bg-surface-secondary">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="tnum text-[11px] font-medium text-accent-strong">{formatDate(event.date)}</p>
                      <h3 className="mt-0.5 text-[14px] font-semibold leading-5">{event.title}</h3>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatTime(event.startTime)} · {event.venue}
                      </p>
                    </div>
                    <CategoryTag category={event.category} className="shrink-0 px-2 py-0.5 text-[10px]" />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={summary.metrics.completedPct} tone={summary.readiness.tone} className="flex-1" />
                    <span className="tnum text-[10px] text-faint">{summary.metrics.completedPct}%</span>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-xs text-faint">No events scheduled this month.</p>
        )}
      </div>
    </div>
  )
}
