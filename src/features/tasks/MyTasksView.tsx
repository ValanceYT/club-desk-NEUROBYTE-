/**
 * My Tasks.
 *
 * A personal work queue across every event. Focus shows everything still open,
 * sorted by due date, with overdue and blocked work surfaced first. The shared
 * drawer handles status changes, notes, and blockers.
 */
import { useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ListChecks,
  Search,
  ShieldAlert,
} from 'lucide-react'
import type { Task } from '../../types'
import { formatDueLabel, formatShortDate, isOverdue, todayISO } from '../../lib/date'
import { getMyTasks } from '../../lib/metrics'
import { useClubDesk } from '../../store/clubDeskContext'
import { useTaskDrawer } from '../../components/tasks/taskDrawerContext'
import { Avatar } from '../../components/ui/Avatar'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Field'
import { PageHeader } from '../../components/ui/PageHeader'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { StatCard } from '../../components/ui/StatCard'
import { DueDate } from '../../components/tasks/TaskBits'

type TaskScope = 'focus' | 'done' | 'all'

export function MyTasksView() {
  const { state, currentMember, permissions } = useClubDesk()
  const { openTask } = useTaskDrawer()
  const [scope, setScope] = useState<TaskScope>('focus')
  const [query, setQuery] = useState('')
  const today = todayISO()

  const myTasks = getMyTasks(state.tasks, currentMember.id)
  const eventById = new Map(state.events.map((event) => [event.id, event]))

  const openTasks = myTasks.filter((task) => task.status !== 'done')
  const doneTasks = myTasks.filter((task) => task.status === 'done')
  const overdue = openTasks.filter((task) => isOverdue(task.dueDate, task.status, today))
  const blocked = openTasks.filter((task) => task.status === 'blocked')

  // Small, derived list; filtering inline keeps the component easy to read and
  // avoids memo dependencies that change identity on every render.
  const baseTasks: Task[] = scope === 'focus' ? openTasks : scope === 'done' ? doneTasks : myTasks
  const needle = query.trim().toLowerCase()
  const visible = needle
    ? baseTasks.filter((task) => {
        const event = eventById.get(task.eventId)
        return (
          task.title.toLowerCase().includes(needle) ||
          task.description.toLowerCase().includes(needle) ||
          (event?.title.toLowerCase().includes(needle) ?? false)
        )
      })
    : baseTasks

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Personal queue"
        title="My tasks"
        description={
          permissions.isManager
            ? 'Your own assignments. You can also manage any task from its event workspace.'
            : 'Everything assigned to you, across every event. Update status, add notes, and flag blockers.'
        }
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-surface px-2.5 py-1.5 shadow-card">
            <Avatar member={currentMember} size="sm" />
            <span className="text-left">
              <span className="block text-[12px] font-semibold leading-4 text-ink">{currentMember.name}</span>
              <span className="block text-[10px] leading-4 text-muted">{currentMember.title}</span>
            </span>
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Open tasks" value={openTasks.length} hint="Still in motion" icon={ListChecks} tone="accent" />
        <StatCard
          label="Overdue"
          value={overdue.length}
          hint={overdue.length > 0 ? 'Needs a new date or a push' : 'All on schedule'}
          icon={Clock3}
          tone={overdue.length > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          label="Blocked"
          value={blocked.length}
          hint={blocked.length > 0 ? 'Waiting on someone' : 'Nothing stuck'}
          icon={ShieldAlert}
          tone={blocked.length > 0 ? 'danger' : 'neutral'}
        />
        <StatCard label="Completed" value={doneTasks.length} hint="Finished tasks" icon={CheckCircle2} tone="success" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          options={[
            { value: 'focus', label: `Focus (${openTasks.length})` },
            { value: 'done', label: `Done (${doneTasks.length})` },
            { value: 'all', label: 'All' },
          ]}
          value={scope}
          onChange={setScope}
          ariaLabel="Filter my tasks"
        />
        <div className="relative w-full sm:w-[260px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(input) => setQuery(input.target.value)}
            placeholder="Search your tasks…"
            aria-label="Search my tasks"
            className="h-9 pl-8 text-[13px]"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={scope === 'done' ? CheckCircle2 : ListChecks}
            title={
              query
                ? 'No matching tasks'
                : scope === 'done'
                  ? 'Nothing completed yet'
                  : scope === 'focus'
                    ? 'Your queue is clear'
                    : 'No tasks assigned'
            }
            description={
              query
                ? 'Try a different search, or switch back to Focus.'
                : scope === 'done'
                  ? 'Finished tasks will collect here.'
                  : scope === 'focus'
                    ? 'When a lead assigns you work it will appear here with its due date.'
                    : 'Ask a team lead to assign you a task on an event board.'
            }
            action={
              <ButtonLink to="/events" variant="secondary" size="sm">
                Browse events
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
            compact
          />
        ) : (
          <ol className="divide-y divide-hairline">
            {visible.map((task) => {
              const event = eventById.get(task.eventId)
              const taskOverdue = isOverdue(task.dueDate, task.status, today)
              return (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => openTask(task.id)}
                    className="flex w-full flex-col gap-2 px-4 py-3.5 text-left transition hover:bg-surface-secondary sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={task.status} className="px-2 py-0.5 text-[10px]" />
                        <PriorityBadge priority={task.priority} />
                        {task.blocker ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-danger-strong">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Blocked
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1.5 block text-[14px] font-semibold leading-5 text-ink">{task.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        {event ? (
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
                            <CalendarDays className="h-3 w-3 shrink-0 text-faint" aria-hidden="true" />
                            <span className="truncate">{event.title}</span>
                          </span>
                        ) : (
                          <span className="text-faint">Event removed</span>
                        )}
                        <span className="tnum text-[10px] text-faint">Due {formatShortDate(task.dueDate)}</span>
                      </span>
                    </span>

                    <span className="flex items-center gap-3 sm:shrink-0">
                      <DueDate date={task.dueDate} status={task.status} className="text-[11px]" />
                      {taskOverdue ? (
                        <span className="tnum hidden text-[10px] font-medium text-danger-strong sm:inline">
                          {formatDueLabel(task.dueDate, today)}
                        </span>
                      ) : null}
                      <ChevronRight className="h-4 w-4 text-faint" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </Card>

      <p className="text-center text-[11px] text-faint">
        Tip: open a task to add a progress note. Notes are visible to everyone on the event.
      </p>
    </div>
  )
}
