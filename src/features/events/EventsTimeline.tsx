/**
 * Event timeline grouped by month.
 * A quiet vertical rhythm shows how the club calendar builds toward event day,
 * with each node carrying readiness and blocker context.
 */
import { Link } from 'react-router-dom'
import { CalendarDays, MapPin } from 'lucide-react'
import type { ClubEvent, Member, Task } from '../../types'
import { formatDate, formatTime, groupByMonth, monthKeyLabel, todayISO } from '../../lib/date'
import { summarizeEvent } from '../../lib/metrics'
import { Avatar } from '../../components/ui/Avatar'
import { CategoryTag, CountBadge } from '../../components/ui/Badge'
import { ProgressBar, ReadinessBadge } from '../../components/ui/Progress'

export function EventsTimeline({
  events,
  tasks,
  members,
}: {
  events: ClubEvent[]
  tasks: Task[]
  members: Member[]
}) {
  const today = todayISO()
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const grouped = groupByMonth(sorted, (event) => event.date)

  return (
    <div className="grid gap-7">
      {grouped.map(([month, monthEvents]) => (
        <section key={month} aria-label={monthKeyLabel(month)}>
          <div className="mb-3 flex items-center gap-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-faint">
              {monthKeyLabel(month)}
            </h2>
            <span className="h-px flex-1 bg-hairline" />
            <span className="tnum text-[10px] text-faint">{monthEvents.length}</span>
          </div>
          <div className="relative ml-2 border-l border-hairline pl-5 sm:ml-3 sm:pl-6">
            {monthEvents.map((event) => {
              const summary = summarizeEvent(event, tasks, today)
              const lead = members.find((member) => member.id === event.leadId)
              const isPast = event.date < today
              return (
                <article key={event.id} className="relative pb-5 last:pb-0">
                  <span
                    className={`absolute -left-[26px] top-3 h-2.5 w-2.5 rounded-full border-2 border-canvas sm:-left-[31px] ${
                      isPast ? 'bg-faint' : event.category === 'workshop' ? 'bg-warning' : 'bg-accent'
                    }`}
                    aria-hidden="true"
                  />
                  <Link
                    to={`/events/${event.id}`}
                    className="block rounded-2xl border border-hairline bg-surface p-4 shadow-card transition duration-200 ease-apple hover:shadow-raised sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryTag category={event.category} className="px-2 py-0.5 text-[10px]" />
                          <span className="tnum text-[11px] font-medium text-muted">
                            {formatDate(event.date)} · {formatTime(event.startTime)}
                          </span>
                          {isPast ? (
                            <span className="text-[10px] font-medium text-faint">Past</span>
                          ) : null}
                        </div>
                        <h3 className="mt-1.5 text-[15px] font-semibold leading-5 tracking-[-0.015em]">
                          {event.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0 text-faint" aria-hidden="true" />
                            <span className="truncate">{event.venue}</span>
                          </span>
                          {lead ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Avatar member={lead} size="xs" className="h-5 w-5 text-[9px]" />
                              {lead.name}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <ReadinessBadge
                        label={summary.readiness.label}
                        tone={summary.readiness.tone}
                        className="shrink-0 self-start"
                      />
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-5">
                      <div>
                        <div className="mb-1 flex justify-between text-[10px] text-muted">
                          <span>{summary.metrics.done} of {summary.metrics.total} tasks done</span>
                          <span className="tnum font-semibold text-ink">{summary.metrics.completedPct}%</span>
                        </div>
                        <ProgressBar value={summary.metrics.completedPct} tone={summary.readiness.tone} />
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3 w-3 text-faint" aria-hidden="true" />
                          {summary.metrics.overdue} overdue
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CountBadge count={summary.metrics.blocked} tone="danger" />
                          blocked
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
