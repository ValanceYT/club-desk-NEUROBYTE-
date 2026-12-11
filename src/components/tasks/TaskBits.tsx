/**
 * Shared task metadata treatments.
 * Keeping owner, due-date, and priority rendering consistent makes the Kanban,
 * list, dashboard, blockers, and drawer all scan the same way.
 */
import { CalendarClock } from 'lucide-react'
import type { Member, Priority, TaskStatus } from '../../types'
import { formatDueLabel, isOverdue, todayISO } from '../../lib/date'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { PriorityBadge } from '../ui/Badge'

export function TaskOwner({
  member,
  size = 'xs',
  className,
}: {
  member: Member | null | undefined
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  if (!member) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-xs text-faint', className)}>
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-hairline text-[9px]">
          —
        </span>
        Unassigned
      </span>
    )
  }
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1.5 text-xs text-muted', className)}>
      <Avatar member={member} size={size} />
      <span className="truncate">{member.name}</span>
    </span>
  )
}

export function DueDate({
  date,
  status,
  className,
}: {
  date: string
  status: TaskStatus
  className?: string
}) {
  const overdue = isOverdue(date, status, todayISO())
  return (
    <span
      className={cn(
        'tnum inline-flex items-center gap-1.5 whitespace-nowrap text-xs',
        overdue ? 'font-medium text-danger-strong' : 'text-muted',
        className,
      )}
    >
      <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {formatDueLabel(date)}
    </span>
  )
}

export function TaskPriority({ priority, className }: { priority: Priority; className?: string }) {
  return <PriorityBadge priority={priority} className={className} />
}
