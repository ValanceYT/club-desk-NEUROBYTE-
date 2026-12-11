/**
 * Event workspace.
 *
 * The operational home for one event: readiness at a glance, then a Kanban board
 * or dense list of every task. Managers can create/edit/assign; members can move
 * and note their own work. Every card opens the shared task drawer.
 */
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutGrid,
  ListChecks,
  MapPin,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Task, TaskStatus } from '../../types'
import { TASK_STATUS_META } from '../../types'
import { formatDate, formatTime, todayISO } from '../../lib/date'
import { summarizeEvent } from '../../lib/metrics'
import { useClubDesk } from '../../store/clubDeskContext'
import { useTaskDrawer } from '../../components/tasks/taskDrawerContext'
import { useToast } from '../../components/ui/toastContext'
import { Avatar } from '../../components/ui/Avatar'
import { CategoryTag } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Field'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressBar, ReadinessBadge } from '../../components/ui/Progress'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { BlockerModal } from '../tasks/BlockerModal'
import { TaskFormModal } from '../tasks/TaskFormModal'
import { EventFormModal } from './EventFormModal'
import { KanbanBoard } from './KanbanBoard'
import { TaskListView } from './TaskListView'

/** Small square metric used in the workspace overview row. */
function WorkspaceMetric({
  icon: Icon,
  label,
  value,
  tone = 'neutral',
}: {
  icon: LucideIcon
  label: string
  value: string | number
  tone?: 'neutral' | 'success' | 'danger' | 'warning' | 'accent'
}) {
  const tones = {
    neutral: 'bg-surface-tertiary text-muted',
    success: 'bg-success-soft text-success-strong',
    danger: 'bg-danger-soft text-danger-strong',
    warning: 'bg-warning-soft text-warning-strong',
    accent: 'bg-accent-soft text-accent-strong',
  }
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-hairline bg-surface px-3 py-2.5 shadow-card">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="tnum text-[16px] font-semibold leading-5 text-ink">{value}</p>
        <p className="truncate text-[10px] text-faint">{label}</p>
      </div>
    </div>
  )
}

export function EventWorkspace() {
  const { eventId } = useParams<{ eventId: string }>()
  const { state, currentMember, permissions, moveTask, resolveBlocker } = useClubDesk()
  const { openTask } = useTaskDrawer()
  const { toast } = useToast()
  const today = todayISO()

  const event = state.events.find((item) => item.id === eventId) ?? null
  const [view, setView] = useState<'board' | 'list'>('board')
  const [scope, setScope] = useState<'all' | 'mine'>('all')
  const [query, setQuery] = useState('')
  const [taskModal, setTaskModal] = useState<{ open: boolean; status: TaskStatus }>({
    open: false,
    status: 'todo',
  })
  const [blockerTask, setBlockerTask] = useState<Task | null>(null)
  const [editOpen, setEditOpen] = useState(false)

  const eventTasks = useMemo(
    () => state.tasks.filter((task) => task.eventId === eventId),
    [state.tasks, eventId],
  )
  const filteredTasks = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return eventTasks.filter((task) => {
      if (scope === 'mine' && task.ownerId !== currentMember.id) return false
      if (!needle) return true
      return (
        task.title.toLowerCase().includes(needle) ||
        task.description.toLowerCase().includes(needle)
      )
    })
  }, [eventTasks, scope, currentMember.id, query])

  const summary = event ? summarizeEvent(event, state.tasks, today) : null
  const lead = event ? state.members.find((member) => member.id === event.leadId) : null
  const mine = eventTasks.filter((task) => task.ownerId === currentMember.id).length

  if (!event || !summary) {
    return (
      <div className="animate-fade-up">
        <PageHeader
          eyebrow="Events"
          title="Event not found"
          description="This event may have been removed, or the link is out of date."
          actions={
            <ButtonLink to="/events" variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All events
            </ButtonLink>
          }
        />
      </div>
    )
  }

  function handleMove(task: Task, status: TaskStatus) {
    const result = moveTask(task.id, status)
    if (!result.ok) {
      toast({ title: 'Could not move task', description: result.error, tone: 'error' })
      return
    }
    toast({ title: `Moved to ${TASK_STATUS_META[status].label}`, tone: 'success' })
  }

  function handleResolveBlocker(task: Task) {
    const result = resolveBlocker(task.id)
    if (!result.ok) {
      toast({ title: 'Could not resolve blocker', description: result.error, tone: 'error' })
      return
    }
    toast({ title: 'Blocker resolved', description: `“${task.title}” is back in progress.`, tone: 'success' })
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-[12px] font-medium text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All events
        </Link>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryTag category={event.category} />
            <ReadinessBadge label={summary.readiness.label} tone={summary.readiness.tone} />
            {summary.metrics.blocked > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger-strong">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {summary.metrics.blocked} blocked
              </span>
            ) : null}
          </div>
          <h1 className="mt-2.5 text-balance text-[28px] font-semibold leading-tight tracking-[-0.035em] sm:text-[34px]">
            {event.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{event.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted">
            <span className="tnum inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
              {formatDate(event.date)} · {formatTime(event.startTime)}–{formatTime(event.endTime)}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-faint" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </span>
            {lead ? (
              <span className="inline-flex items-center gap-1.5">
                <Avatar member={lead} size="xs" className="h-5 w-5 text-[9px]" />
                Lead · {lead.name}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
              {eventTasks.length} tasks · {mine} assigned to you
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {permissions.canEditEvents ? (
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit event
            </Button>
          ) : null}
          {permissions.canCreateTasks ? (
            <Button variant="primary" onClick={() => setTaskModal({ open: true, status: 'todo' })}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add task
            </Button>
          ) : null}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <WorkspaceMetric icon={ListChecks} label="Total tasks" value={summary.metrics.total} />
        <WorkspaceMetric icon={CheckCircle2} label="Completed" value={`${summary.metrics.completedPct}%`} tone="success" />
        <WorkspaceMetric
          icon={Clock3}
          label="Overdue"
          value={summary.metrics.overdue}
          tone={summary.metrics.overdue > 0 ? 'warning' : 'neutral'}
        />
        <WorkspaceMetric
          icon={ShieldAlert}
          label="Blocked"
          value={summary.metrics.blocked}
          tone={summary.metrics.blocked > 0 ? 'danger' : 'neutral'}
        />
      </div>

      <Card className="p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-ink">Event readiness</span>
          <span className="tnum text-[12px] text-muted">
            {summary.metrics.done} of {summary.metrics.total} tasks done · {summary.metrics.completedPct}%
          </span>
        </div>
        <ProgressBar value={summary.metrics.completedPct} tone={summary.readiness.tone} label={`${event.title} readiness`} />
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
          <span>{summary.metrics.inProgress} in progress</span>
          <span>{summary.metrics.todo} to do</span>
          <span className={summary.metrics.blocked > 0 ? 'font-medium text-danger-strong' : ''}>
            {summary.metrics.blocked} blocked
          </span>
          <span className={summary.metrics.overdue > 0 ? 'font-medium text-warning-strong' : ''}>
            {summary.metrics.overdue} overdue
          </span>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-[280px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(input) => setQuery(input.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks in this event"
            className="h-9 pl-8 text-[13px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            options={[
              { value: 'all', label: 'All tasks' },
              { value: 'mine', label: 'Mine' },
            ]}
            value={scope}
            onChange={setScope}
            ariaLabel="Filter tasks by owner"
            size="sm"
          />
          <SegmentedControl
            options={[
              { value: 'board', label: 'Board', icon: LayoutGrid },
              { value: 'list', label: 'List', icon: ListChecks },
            ]}
            value={view}
            onChange={setView}
            ariaLabel="Switch task layout"
            size="sm"
          />
        </div>
      </div>

      <p className="text-[11px] text-muted">
        {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
        {scope === 'mine' ? ' assigned to you' : ''}
        {query ? ` matching “${query.trim()}”` : ''}
        {!permissions.canCreateTasks ? ' · You can update tasks assigned to you' : ''}
      </p>

      {eventTasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Break the event into owners and deadlines so nothing gets lost in the group chat."
            action={
              permissions.canCreateTasks ? (
                <Button variant="primary" size="sm" onClick={() => setTaskModal({ open: true, status: 'todo' })}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add the first task
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <>
          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-hairline bg-surface px-4 py-8 text-center">
              <AlertTriangle className="mx-auto h-5 w-5 text-faint" aria-hidden="true" />
              <p className="mt-2 text-[13px] font-medium text-ink">No tasks match these filters</p>
              <p className="mt-0.5 text-xs text-muted">Clear the search or switch back to all tasks.</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setQuery('')
                  setScope('all')
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : view === 'board' ? (
            <KanbanBoard
              tasks={filteredTasks}
              members={state.members}
              canManageTasks={permissions.canCreateTasks}
              canMove={(task) =>
                permissions.canMoveTask(task) &&
                (task.status !== 'blocked' || permissions.canResolveBlockers)
              }
              onOpenTask={openTask}
              onAddTask={(status) => setTaskModal({ open: true, status })}
              onMove={handleMove}
              onBlock={(task) => setBlockerTask(task)}
            />
          ) : (
            <TaskListView tasks={filteredTasks} members={state.members} onOpenTask={openTask} />
          )}
        </>
      )}

      {summary.metrics.blocked > 0 && permissions.canResolveBlockers ? (
        <Card className="border-danger/20 bg-danger-soft/40 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger-strong">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-danger-strong">
                  {summary.metrics.blocked} {summary.metrics.blocked === 1 ? 'task is' : 'tasks are'} blocked
                </p>
                <p className="text-[11px] leading-5 text-muted">
                  Resolve a blocker once the dependency clears. The task returns to In Progress.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {eventTasks
                .filter((task) => task.status === 'blocked' && task.blocker)
                .slice(0, 3)
                .map((task) => (
                  <Button
                    key={task.id}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleResolveBlocker(task)}
                    title={task.blocker?.reason}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="max-w-[180px] truncate">{task.title}</span>
                  </Button>
                ))}
            </div>
          </div>
        </Card>
      ) : null}

      {editOpen ? <EventFormModal open onClose={() => setEditOpen(false)} event={event} /> : null}

      {taskModal.open ? (
        <TaskFormModal
          open
          onClose={() => setTaskModal((current) => ({ ...current, open: false }))}
          event={event}
          defaultStatus={taskModal.status}
        />
      ) : null}

      {blockerTask ? (
        <BlockerModal open onClose={() => setBlockerTask(null)} task={blockerTask} />
      ) : null}
    </div>
  )
}
