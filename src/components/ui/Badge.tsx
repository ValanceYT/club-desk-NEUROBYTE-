/**
 * Status, priority, category, and role badges.
 * Each badge carries text as well as color so meaning never depends on hue alone.
 */
import type { ClubEvent, EventCategory, Member, Priority, TaskStatus } from '../../types'
import { EVENT_CATEGORY_META, PRIORITY_META, ROLE_META, TASK_STATUS_META } from '../../types'
import { cn } from '../../lib/utils'

const statusStyles: Record<TaskStatus, { dot: string; badge: string; text: string }> = {
  todo: {
    dot: 'bg-faint',
    badge: 'bg-surface-tertiary text-muted',
    text: 'text-muted',
  },
  in_progress: {
    dot: 'bg-accent',
    badge: 'bg-accent-soft text-accent-strong',
    text: 'text-accent-strong',
  },
  blocked: {
    dot: 'bg-danger',
    badge: 'bg-danger-soft text-danger-strong',
    text: 'text-danger-strong',
  },
  done: {
    dot: 'bg-success',
    badge: 'bg-success-soft text-success-strong',
    text: 'text-success-strong',
  },
}

/** Pill with a small colored dot and an explicit label. */
export function StatusBadge({
  status,
  className,
  withDot = true,
}: {
  status: TaskStatus
  className?: string
  withDot?: boolean
}) {
  const meta = TASK_STATUS_META[status]
  const style = statusStyles[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium',
        style.badge,
        className,
      )}
    >
      {withDot ? <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" /> : null}
      {meta.label}
    </span>
  )
}

/** Tiny colored dot plus text, used where a full pill would be too loud. */
export function StatusText({ status, className }: { status: TaskStatus; className?: string }) {
  const meta = TASK_STATUS_META[status]
  const style = statusStyles[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', style.text, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

/** Priority uses a three-bar signal instead of another bright pill. */
export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const bars = priority === 'high' ? 3 : priority === 'medium' ? 2 : 1
  const tone =
    priority === 'high' ? 'bg-danger' : priority === 'medium' ? 'bg-warning' : 'bg-faint'
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-xs text-muted', className)}
      title={`${PRIORITY_META[priority].label} priority`}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn('w-0.5 rounded-sm', bar <= bars ? tone : 'bg-hairline', bar === 1 ? 'h-1.5' : bar === 2 ? 'h-2' : 'h-2.5')}
          />
        ))}
      </span>
      {PRIORITY_META[priority].label}
    </span>
  )
}

/** Category tag for events. */
export function CategoryTag({ category, className }: { category: EventCategory; className?: string }) {
  const meta = EVENT_CATEGORY_META[category]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        meta.softClass,
        meta.textClass,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

/** Neutral role badge used by the switcher and profile surfaces. */
export function RoleBadge({ role, className }: { role: Member['role']; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md bg-surface-tertiary px-1.5 py-0.5 text-[11px] font-medium text-muted',
        className,
      )}
    >
      {ROLE_META[role].shortLabel}
    </span>
  )
}

/** Small count bubble for navigation and column headers. */
export function CountBadge({
  count,
  tone = 'neutral',
  className,
}: {
  count: number
  tone?: 'neutral' | 'danger' | 'accent'
  className?: string
}) {
  const tones = {
    neutral: 'bg-surface-tertiary text-muted',
    danger: 'bg-danger-soft text-danger-strong',
    accent: 'bg-accent-soft text-accent-strong',
  }
  return (
    <span
      className={cn(
        'tnum inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
        tones[tone],
        className,
      )}
    >
      {count}
    </span>
  )
}

/** Convenience wrapper for event cards that only need the category. */
export function EventCategoryBadge({ event }: { event: ClubEvent }) {
  return <CategoryTag category={event.category} />
}
