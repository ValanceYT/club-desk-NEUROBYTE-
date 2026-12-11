/**
 * Dashboard.
 *
 * The secretary's morning view: what is stuck, what is next, and what needs a
 * decision. The Active Blockers panel is pinned above upcoming events because an
 * unresolved blocker is the single most expensive thing a club can ignore.
 */
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListChecks,
  MapPin,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { Task } from '../../types'
import { formatDate, formatDueLabel, formatTime, getGreeting, todayISO } from '../../lib/date'
import {
  calculateGlobalMetrics,
  getActiveBlockers,
  getMyOpenTasks,
  getTasksNeedingAttention,
  summarizeEvents,
} from '../../lib/metrics'
import { useClubDesk } from '../../store/clubDeskContext'
import { useToast } from '../../components/ui/toastContext'
import { useTaskDrawer } from '../../components/tasks/taskDrawerContext'
import { Avatar } from '../../components/ui/Avatar'
import { CountBadge, EventCategoryBadge, StatusBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressBar } from '../../components/ui/Progress'
import { StatCard } from '../../components/ui/StatCard'

/** Compact event row with a date block, used by the upcoming section. */
function UpcomingEventRow({
  event,
  taskCount,
  doneCount,
  blockedCount,
  readinessLabel,
  readinessTone,
}: {
  event: ReturnType<typeof summarizeEvents>[number]['event']
  taskCount: number
  doneCount: number
  blockedCount: number
  readinessLabel: string
  readinessTone: 'success' | 'warning' | 'danger' | 'neutral' | 'accent'
}) {
  const date = new Date(`${event.date}T00:00:00.000Z`)
  const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', timeZone: 'UTC' }).format(date)
  const month = new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' })
    .format(date)
    .toUpperCase()

  return (
    <Link
      to={`/events/${event.id}`}
      className="group flex items-center gap-3 border-t border-hairline px-4 py-3.5 transition first:border-t-0 hover:bg-surface-secondary sm:px-5"
    >
      <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-hairline bg-surface-secondary">
        <span className="tnum text-[15px] font-semibold leading-4 text-ink">{day}</span>
        <span className="text-[9px] font-semibold tracking-[0.06em] text-faint">{month}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <EventCategoryBadge event={event} />
          {blockedCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-danger-strong">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              {blockedCount} blocked
            </span>
          ) : null}
        </span>
        <span className="mt-1 block truncate text-[13px] font-semibold text-ink">{event.title}</span>
        <span className="tnum mt-0.5 block truncate text-[11px] text-muted">
          {formatTime(event.startTime)} · {event.venue}
        </span>
        <span className="mt-2 flex items-center gap-2">
          <ProgressBar value={taskCount === 0 ? 0 : Math.round((doneCount / taskCount) * 100)} tone={readinessTone} className="max-w-[180px]" />
          <span className="tnum text-[10px] text-faint">
            {doneCount}/{taskCount}
          </span>
          <span className="ml-auto hidden text-[10px] font-medium text-muted sm:inline">{readinessLabel}</span>
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-faint transition group-hover:text-accent" aria-hidden="true" />
    </Link>
  )
}

export function DashboardView() {
  const { state, currentMember, permissions, resolveBlocker } = useClubDesk()
  const { toast } = useToast()
  const { openTask } = useTaskDrawer()
  const today = todayISO()

  const metrics = calculateGlobalMetrics(state.events, state.tasks, currentMember.id, today)
  const summaries = summarizeEvents(state.events, state.tasks, today)
  const upcoming = summaries.filter((summary) => summary.event.date >= today).slice(0, 3)
  const blockers = getActiveBlockers(state.tasks)
  const myOpenTasks = getMyOpenTasks(state.tasks, currentMember.id, today)
  const attention = getTasksNeedingAttention(state.tasks, currentMember.id, today)
  const eventById = new Map(state.events.map((event) => [event.id, event]))
  const memberById = new Map(state.members.map((member) => [member.id, member]))
  const firstName = currentMember.name.split(' ')[0]

  function resolve(task: Task) {
    const result = resolveBlocker(task.id)
    if (!result.ok) {
      toast({ title: 'Could not resolve blocker', description: result.error, tone: 'error' })
      return
    }
    toast({
      title: 'Blocker resolved',
      description: `“${task.title}” is back in progress.`,
      tone: 'success',
    })
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow={formatDate(today)}
        title={`${getGreeting()}, ${firstName}`}
        description={
          permissions.isManager
            ? 'Your club’s operating picture: what is stuck, what is next, and where the team needs a decision.'
            : 'The latest on your work and the events you are helping deliver. Update your tasks, add notes, and flag blockers.'
        }
        actions={
          <>
            <ButtonLink to="/tasks" variant="secondary">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              My tasks
            </ButtonLink>
            {permissions.canCreateEvents ? (
              <ButtonLink to="/events" variant="primary">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Plan an event
              </ButtonLink>
            ) : (
              <ButtonLink to="/events" variant="primary">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Browse events
              </ButtonLink>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Upcoming events"
          value={metrics.upcomingEvents}
          hint={`${state.events.length} total in the workspace`}
          icon={CalendarDays}
          tone="accent"
        />
        <StatCard
          label="Tasks complete"
          value={`${metrics.completedPct}%`}
          hint={`${metrics.doneTasks} of ${metrics.totalTasks} tasks done`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Overdue"
          value={metrics.overdueTasks}
          hint={metrics.overdueTasks === 1 ? '1 task needs attention' : 'Tasks past their due date'}
          icon={Clock3}
          tone={metrics.overdueTasks > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          label="Active blockers"
          value={metrics.activeBlockers}
          hint={metrics.activeBlockers > 0 ? 'Waiting on a decision or asset' : 'Nothing is stuck'}
          icon={ShieldAlert}
          tone={metrics.activeBlockers > 0 ? 'danger' : 'neutral'}
        />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          {/* Pinned active blockers — deliberately first. */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-danger-soft text-danger-strong">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Active blockers</h2>
                  <p className="text-[11px] text-muted">Pinned until resolved</p>
                </div>
                <CountBadge count={blockers.length} tone={blockers.length > 0 ? 'danger' : 'neutral'} />
              </div>
              <Link
                to="/blockers"
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-medium text-muted transition hover:bg-surface-tertiary hover:text-ink"
              >
                View all
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            {blockers.length === 0 ? (
              <div className="flex items-center gap-3 px-5 py-6">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-strong">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">No active blockers</p>
                  <p className="text-xs text-muted">Every task can move forward. Keep it that way.</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-hairline">
                {blockers.slice(0, 4).map((task) => {
                  const event = eventById.get(task.eventId)
                  const owner = task.ownerId ? memberById.get(task.ownerId) : null
                  const resolver = task.blocker ? memberById.get(task.blocker.resolutionOwnerId) : null
                  return (
                    <article key={task.id} className="px-4 py-3.5 sm:px-5">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger-strong">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <button
                              type="button"
                              onClick={() => openTask(task.id)}
                              className="min-w-0 truncate text-left text-[13px] font-semibold text-ink underline-offset-2 hover:underline"
                            >
                              {task.title}
                            </button>
                            <span className="text-[10px] text-faint">·</span>
                            <span className="truncate text-[10px] text-muted">{event?.title}</span>
                            <span className="ml-auto shrink-0 rounded-full bg-danger-soft px-2 py-0.5 text-[10px] font-medium text-danger-strong">
                              {formatDueLabel(task.dueDate, today)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-muted">{task.blocker?.reason}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            {owner ? (
                              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                                <Avatar member={owner} size="xs" className="h-5 w-5 text-[9px]" />
                                Owner · {owner.name}
                              </span>
                            ) : null}
                            {resolver ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-muted">
                                Needs <span className="font-medium text-ink">{resolver.name}</span>
                              </span>
                            ) : null}
                            {permissions.canResolveBlockers ? (
                              <Button
                                variant="soft"
                                size="sm"
                                className="ml-auto h-7 px-2.5 text-[11px]"
                                onClick={() => resolve(task)}
                              >
                                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                Resolve
                              </Button>
                            ) : (
                              <span className="ml-auto text-[10px] text-faint">Lead or secretary resolves</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
                {blockers.length > 4 ? (
                  <Link
                    to="/blockers"
                    className="flex items-center justify-center gap-1 px-4 py-2.5 text-[11px] font-medium text-accent-strong hover:bg-surface-secondary"
                  >
                    +{blockers.length - 4} more blockers
                  </Link>
                ) : null}
              </div>
            )}
          </Card>

          {/* Upcoming events */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Upcoming events</h2>
                <p className="text-[11px] text-muted">The next three dates on the club calendar</p>
              </div>
              <div className="flex items-center gap-2">
                {permissions.canCreateEvents ? (
                  <ButtonLink to="/events" variant="secondary" size="sm">
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    New event
                  </ButtonLink>
                ) : null}
                <ButtonLink to="/events" variant="ghost" size="sm">
                  All events
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming events"
                description="Plan the next club event to give everyone a shared deadline and plan."
                compact
                action={
                  permissions.canCreateEvents ? (
                    <ButtonLink to="/events" variant="primary" size="sm">
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Plan an event
                    </ButtonLink>
                  ) : undefined
                }
              />
            ) : (
              upcoming.map((summary) => (
                <UpcomingEventRow
                  key={summary.event.id}
                  event={summary.event}
                  taskCount={summary.metrics.total}
                  doneCount={summary.metrics.done}
                  blockedCount={summary.metrics.blocked}
                  readinessLabel={summary.readiness.label}
                  readinessTone={summary.readiness.tone}
                />
              ))
            )}
          </Card>
        </div>

        <div className="grid gap-5">
          {/* My focus */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3.5">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.02em]">My focus</h2>
                <p className="text-[11px] text-muted">
                  {attention.length > 0 ? `${attention.length} due soon or stuck` : 'Nothing urgent'}
                </p>
              </div>
              <ButtonLink to="/tasks" variant="ghost" size="sm">
                All tasks
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </ButtonLink>
            </div>
            {myOpenTasks.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-success" aria-hidden="true" />
                <p className="mt-2 text-[13px] font-semibold text-ink">You are all caught up</p>
                <p className="mt-0.5 text-[11px] text-muted">No open tasks assigned to you.</p>
              </div>
            ) : (
              <ol className="divide-y divide-hairline">
                {myOpenTasks.slice(0, 5).map((task) => {
                  const event = eventById.get(task.eventId)
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => openTask(task.id)}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-surface-secondary"
                      >
                        <span className="mt-0.5">
                          <StatusBadge status={task.status} withDot className="px-2 py-0.5 text-[10px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-medium text-ink">{task.title}</span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-faint">
                            <CalendarDays className="h-3 w-3" aria-hidden="true" />
                            <span className="truncate">{event?.title ?? 'Event removed'}</span>
                          </span>
                        </span>
                        <span
                          className={`tnum shrink-0 text-[10px] ${
                            task.dueDate < today ? 'font-medium text-danger-strong' : 'text-muted'
                          }`}
                        >
                          {formatDueLabel(task.dueDate, today)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            )}
          </Card>

          {/* Quick progress summaries */}
          <Card className="overflow-hidden">
            <div className="border-b border-hairline px-4 py-3.5">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Readiness by event</h2>
              <p className="text-[11px] text-muted">Completion across upcoming events</p>
            </div>
            <div className="space-y-3.5 px-4 py-4">
              {upcoming.length === 0 ? (
                <p className="text-xs text-faint">Create an event to see readiness.</p>
              ) : (
                upcoming.map((summary) => (
                  <Link key={summary.event.id} to={`/events/${summary.event.id}`} className="group block">
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-[12px] font-medium text-ink group-hover:text-accent-strong">
                        {summary.event.title}
                      </span>
                      <span className="tnum shrink-0 text-[11px] font-semibold text-ink">
                        {summary.metrics.completedPct}%
                      </span>
                    </div>
                    <ProgressBar
                      value={summary.metrics.completedPct}
                      tone={summary.readiness.tone}
                      label={`${summary.event.title} readiness`}
                    />
                    <div className="mt-1 flex items-center justify-between text-[10px] text-faint">
                      <span>{summary.readiness.label}</span>
                      <span>
                        {summary.metrics.done}/{summary.metrics.total} tasks
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>

          {/* Small team context card */}
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[13px] font-semibold">Campus Circle team</h2>
                <p className="text-[11px] text-muted">
                  {state.members.length} members · {state.tasks.filter((task) => task.status !== 'done').length} open tasks
                </p>
              </div>
              <Link
                to="/settings"
                className="rounded-lg px-1.5 py-1 text-[11px] font-medium text-accent-strong transition hover:bg-accent-soft"
              >
                Manage
              </Link>
            </div>
            <div className="mt-3 flex items-center -space-x-2">
              {state.members.slice(0, 5).map((member) => (
                <Avatar key={member.id} member={member} size="sm" ring />
              ))}
              {state.members.length > 5 ? (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-tertiary text-[10px] font-semibold text-muted ring-2 ring-surface">
                  +{state.members.length - 5}
                </span>
              ) : null}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-faint">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Campus Circle · Student Activity Centre
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
