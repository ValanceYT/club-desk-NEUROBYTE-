/**
 * Event summary cards.
 * Every card shows the four numbers secretaries actually need before a meeting:
 * total tasks, completed percentage, overdue items, and active blockers. Data is
 * derived live from the store by `summarizeEvent`.
 */
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, MapPin, ShieldAlert } from 'lucide-react'
import type { Member } from '../../types'
import type { EventSummary } from '../../lib/metrics'
import { formatDate, formatTime } from '../../lib/date'
import { cn } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { CategoryTag } from '../../components/ui/Badge'
import { ProgressBar, ReadinessBadge } from '../../components/ui/Progress'

function Metric({ label, value, danger = false }: { label: string; value: string | number; danger?: boolean }) {
  return (
    <div className="min-w-0">
      <p className={cn('tnum text-[15px] font-semibold leading-5', danger ? 'text-danger-strong' : 'text-ink')}>
        {value}
      </p>
      <p className="truncate text-[10px] text-faint">{label}</p>
    </div>
  )
}

/** Four-up live summary used by grid and list cards. */
export function EventMetricsStrip({ summary, className }: { summary: EventSummary; className?: string }) {
  const { metrics } = summary
  return (
    <div className={cn('grid grid-cols-4 gap-2 rounded-xl bg-surface-secondary px-3 py-2.5', className)}>
      <Metric label="Tasks" value={metrics.total} />
      <Metric label="Done" value={`${metrics.completedPct}%`} />
      <Metric label="Overdue" value={metrics.overdue} danger={metrics.overdue > 0} />
      <Metric label="Blocked" value={metrics.blocked} danger={metrics.blocked > 0} />
    </div>
  )
}

/** Grid card used by the Events hub and dashboard. */
export function EventSummaryCard({
  summary,
  lead,
  className,
}: {
  summary: EventSummary
  lead?: Member
  className?: string
}) {
  const { event, metrics, readiness } = summary
  return (
    <Link
      to={`/events/${event.id}`}
      className={cn(
        'group flex min-w-0 flex-col rounded-2xl border border-hairline bg-surface p-5 shadow-card transition duration-200 ease-apple hover:-translate-y-0.5 hover:border-hairline hover:shadow-raised active:scale-[0.995]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <CategoryTag category={event.category} />
        <ReadinessBadge label={readiness.label} tone={readiness.tone} />
      </div>

      <h3 className="mt-3 line-clamp-2 text-[17px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink">
        {event.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-[12px] leading-5 text-muted">{event.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
        <span className="tnum inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
          {formatDate(event.date)} · {formatTime(event.startTime)}
        </span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-faint" aria-hidden="true" />
          <span className="truncate">{event.venue}</span>
        </span>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-muted">Readiness</span>
          <span className="tnum text-[11px] font-semibold text-ink">{metrics.completedPct}%</span>
        </div>
        <ProgressBar value={metrics.completedPct} tone={readiness.tone} label={`${event.title} readiness`} />
      </div>

      <EventMetricsStrip summary={summary} className="mt-4" />

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-hairline pt-3">
        {lead ? (
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar member={lead} size="xs" />
            <span className="truncate text-[11px] text-muted">{lead.name}</span>
          </span>
        ) : (
          <span className="text-[11px] text-faint">No lead assigned</span>
        )}
        <span className="flex items-center gap-1 text-[11px] font-medium text-accent opacity-0 transition group-hover:opacity-100">
          Open workspace
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

/** Dense row for the Events list layout. Stacks cleanly on mobile. */
export function EventSummaryRow({ summary, lead }: { summary: EventSummary; lead?: Member }) {
  const { event, metrics, readiness } = summary
  return (
    <Link
      to={`/events/${event.id}`}
      className="group block border-t border-hairline px-4 py-4 transition first:border-t-0 hover:bg-surface-secondary sm:px-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryTag category={event.category} className="px-2 py-0.5 text-[10px]" />
            <ReadinessBadge label={readiness.label} tone={readiness.tone} className="px-2 py-0.5 text-[10px]" />
            {metrics.blocked > 0 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-danger-strong">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                {metrics.blocked} blocked
              </span>
            ) : null}
          </div>
          <h3 className="mt-1.5 text-[15px] font-semibold leading-5 tracking-[-0.015em] text-ink">
            {event.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
            <span className="tnum">{formatDate(event.date)} · {formatTime(event.startTime)}</span>
            <span className="hidden truncate sm:inline">{event.venue}</span>
            {lead ? (
              <span className="inline-flex items-center gap-1.5">
                <Avatar member={lead} size="xs" className="h-5 w-5 text-[9px]" />
                {lead.name}
              </span>
            ) : null}
          </div>
        </div>

        <div className="w-full shrink-0 lg:w-[320px]">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-muted">{metrics.done} of {metrics.total} tasks done</span>
            <span className="tnum font-semibold text-ink">{metrics.completedPct}%</span>
          </div>
          <ProgressBar value={metrics.completedPct} tone={readiness.tone} label={`${event.title} readiness`} />
          <div className="mt-2 grid grid-cols-4 gap-2 lg:hidden">
            <Metric label="Tasks" value={metrics.total} />
            <Metric label="Done" value={`${metrics.completedPct}%`} />
            <Metric label="Overdue" value={metrics.overdue} danger={metrics.overdue > 0} />
            <Metric label="Blocked" value={metrics.blocked} danger={metrics.blocked > 0} />
          </div>
        </div>

        <div className="hidden w-[230px] shrink-0 lg:block">
          <EventMetricsStrip summary={summary} />
        </div>
      </div>
    </Link>
  )
}
