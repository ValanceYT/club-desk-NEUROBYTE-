/**
 * Dense task list for an event.
 * A list row is one button: the whole surface opens the task drawer, so keyboard
 * and touch users get the same interaction. Layout collapses to a card on phones.
 */
import { ListTodo } from 'lucide-react'
import type { Member, Task } from '../../types'
import { formatShortDate } from '../../lib/date'
import { cn } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { DueDate } from '../../components/tasks/TaskBits'

export function TaskListView({
  tasks,
  members,
  onOpenTask,
}: {
  tasks: Task[]
  members: Member[]
  onOpenTask: (taskId: string) => void
}) {
  const ownerById = new Map(members.map((member) => [member.id, member]))
  const sorted = [...tasks].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title),
  )

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface shadow-card">
        <EmptyState
          icon={ListTodo}
          title="No tasks match this view"
          description="Clear the search or add a task to get the event moving."
          compact
        />
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface shadow-card">
      <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_120px_100px_110px] gap-3 border-b border-hairline bg-surface-secondary px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.07em] text-faint md:grid">
        <span>Task</span>
        <span>Owner</span>
        <span>Due</span>
        <span>Priority</span>
        <span>Status</span>
      </div>
      {sorted.map((task) => {
        const owner = task.ownerId ? ownerById.get(task.ownerId) : null
        return (
          <button
            key={task.id}
            type="button"
            onClick={() => onOpenTask(task.id)}
            className="block w-full border-t border-hairline px-4 py-3 text-left transition first:border-t-0 hover:bg-surface-secondary active:bg-surface-tertiary md:grid md:grid-cols-[minmax(0,2.2fr)_1fr_120px_100px_110px] md:items-center md:gap-3"
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-[13px] font-medium text-ink">{task.title}</span>
                {task.blocker ? (
                  <span
                    className="shrink-0 rounded bg-danger-soft px-1.5 py-0.5 text-[9px] font-semibold text-danger-strong"
                    title={task.blocker.reason}
                  >
                    Blocked
                  </span>
                ) : null}
              </span>
              <span className="line-clamp-1 text-[11px] text-faint">
                {task.description || 'No extra context'}
              </span>
            </span>

            <span className="mt-2 flex items-center gap-1.5 md:mt-0">
              {owner ? (
                <>
                  <Avatar member={owner} size="xs" className="h-5 w-5 text-[9px]" />
                  <span className="truncate text-[11px] text-muted">{owner.name}</span>
                </>
              ) : (
                <span className="text-[11px] text-faint">Unassigned</span>
              )}
            </span>

            <span className="mt-1.5 flex items-center gap-3 md:mt-0">
              <DueDate date={task.dueDate} status={task.status} className="md:hidden" />
              <span className="tnum hidden text-[11px] text-muted md:inline">{formatShortDate(task.dueDate)}</span>
              <span className="inline-flex md:hidden">
                <StatusBadge status={task.status} className="px-2 py-0.5 text-[9px]" />
              </span>
            </span>

            <span className="hidden md:inline-flex">
              <PriorityBadge priority={task.priority} />
            </span>
            <span className="hidden md:inline-flex">
              <StatusBadge status={task.status} className="px-2 py-0.5 text-[10px]" />
            </span>

            {/* Mobile-only schedule row keeps the card scannable without a table. */}
            <span className={cn('mt-1.5 flex items-center gap-2 md:hidden')}>
              <PriorityBadge priority={task.priority} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
