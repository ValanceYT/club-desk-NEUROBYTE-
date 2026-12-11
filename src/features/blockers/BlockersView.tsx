/**
 * Blockers view.
 *
 * A single accountability screen for everything currently stuck. Each card names
 * the task, the reason, who owns the work, and who must unblock it. Managers can
 * resolve inline; everyone can open the task for context and progress notes.
 */
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react'
import type { Task } from '../../types'
import { formatAge, formatDueLabel, formatTimestamp, isOverdue, todayISO } from '../../lib/date'
import { getActiveBlockers } from '../../lib/metrics'
import { useClubDesk } from '../../store/clubDeskContext'
import { useTaskDrawer } from '../../components/tasks/taskDrawerContext'
import { useToast } from '../../components/ui/toastContext'
import { Avatar } from '../../components/ui/Avatar'
import { CategoryTag } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'

export function BlockersView() {
  const { state, permissions, resolveBlocker } = useClubDesk()
  const { openTask } = useTaskDrawer()
  const { toast } = useToast()
  const today = todayISO()

  const blockers = getActiveBlockers(state.tasks)
  const eventById = useMemo(() => new Map(state.events.map((event) => [event.id, event])), [state.events])
  const memberById = useMemo(() => new Map(state.members.map((member) => [member.id, member])), [state.members])
  const affectedEvents = new Set(blockers.map((task) => task.eventId))
  const oldest = blockers.reduce<Task | null>((current, task) => {
    if (!current?.blocker || !task.blocker) return current ?? task
    return task.blocker.flaggedAt < current.blocker.flaggedAt ? task : current
  }, null)
  const resolvedActivity = state.activity.filter((entry) => entry.kind === 'blocker_resolved').slice(0, 6)

  function resolve(task: Task) {
    const result = resolveBlocker(task.id)
    if (!result.ok) {
      toast({ title: 'Could not resolve blocker', description: result.error, tone: 'error' })
      return
    }
    toast({
      title: 'Blocker resolved',
      description: `“${task.title}” is back in progress and off the blocker list.`,
      tone: 'success',
    })
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Accountability"
        title="Blockers"
        description="Every task waiting on a decision, approval, or asset. Each blocker names the person responsible for clearing it."
        actions={
          <ButtonLink to="/events" variant="secondary">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            All events
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Active blockers"
          value={blockers.length}
          hint={blockers.length > 0 ? 'Pinned until resolved' : 'Nothing is stuck'}
          icon={ShieldAlert}
          tone={blockers.length > 0 ? 'danger' : 'neutral'}
        />
        <StatCard
          label="Events affected"
          value={affectedEvents.size}
          hint="Across the club calendar"
          icon={CalendarDays}
          tone={affectedEvents.size > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          label="Oldest blocker"
          value={oldest?.blocker ? formatAge(oldest.blocker.flaggedAt) : '—'}
          hint={oldest?.blocker ? `On “${oldest.title}”` : 'No active blockers'}
          icon={Clock3}
          tone={oldest ? 'warning' : 'neutral'}
        />
        <StatCard
          label="Your action"
          value={permissions.canResolveBlockers ? 'Resolve' : 'Review'}
          hint={
            permissions.canResolveBlockers
              ? 'Leads can clear blockers inline'
              : 'Add context for whoever can unblock'
          }
          icon={permissions.canResolveBlockers ? ShieldCheck : UserRound}
          tone={permissions.canResolveBlockers ? 'accent' : 'neutral'}
        />
      </div>

      {blockers.length === 0 ? (
        <Card>
          <EmptyState
            icon={CheckCircle2}
            title="No active blockers"
            description="The team is unblocked. New blockers appear here the moment they are flagged on a task."
            action={
              <ButtonLink to="/events" variant="primary" size="sm">
                Review active events
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
        </Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {blockers.map((task) => {
            const event = eventById.get(task.eventId)
            const owner = task.ownerId ? memberById.get(task.ownerId) : null
            const resolver = task.blocker ? memberById.get(task.blocker.resolutionOwnerId) : null
            const overdue = isOverdue(task.dueDate, task.status, today)
            return (
              <Card key={task.id} className="flex flex-col overflow-hidden border-danger/15">
                <div className="flex items-start justify-between gap-3 border-b border-hairline bg-danger-soft/40 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-[10px] font-semibold text-danger-strong">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        Blocked {task.blocker ? formatAge(task.blocker.flaggedAt) : ''}
                      </span>
                      {event ? <CategoryTag category={event.category} className="px-2 py-0.5 text-[10px]" /> : null}
                    </div>
                    {event ? (
                      <Link
                        to={`/events/${event.id}`}
                        className="mt-1 flex items-center gap-1 text-[10px] font-medium text-muted transition hover:text-accent-strong"
                      >
                        {event.title}
                        <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                  <span
                    className={`tnum shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      overdue ? 'bg-danger-soft text-danger-strong' : 'bg-surface text-muted'
                    }`}
                  >
                    {formatDueLabel(task.dueDate, today)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <button
                    type="button"
                    onClick={() => openTask(task.id)}
                    className="text-left text-[15px] font-semibold leading-5 tracking-[-0.015em] text-ink underline-offset-2 hover:underline"
                  >
                    {task.title}
                  </button>
                  <p className="mt-2 rounded-lg bg-surface-secondary px-3 py-2 text-[12px] leading-5 text-muted">
                    {task.blocker?.reason}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-faint">Task owner</p>
                      <div className="mt-1">
                        {owner ? (
                          <span className="inline-flex items-center gap-1.5 text-muted">
                            <Avatar member={owner} size="xs" className="h-5 w-5 text-[9px]" />
                            <span className="truncate">{owner.name}</span>
                          </span>
                        ) : (
                          <span className="text-faint">Unassigned</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-faint">Needs resolution from</p>
                      <div className="mt-1">
                        {resolver ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                            <Avatar member={resolver} size="xs" className="h-5 w-5 text-[9px]" />
                            <span className="truncate">{resolver.name}</span>
                          </span>
                        ) : (
                          <span className="text-faint">A team lead</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-faint">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      {task.notes.length} {task.notes.length === 1 ? 'note' : 'notes'}
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openTask(task.id)}>
                        Open task
                      </Button>
                      {permissions.canResolveBlockers ? (
                        <Button variant="soft" size="sm" onClick={() => resolve(task)}>
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Resolve
                        </Button>
                      ) : (
                        <span className="text-[10px] text-faint">A lead will resolve</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {resolvedActivity.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
            <h2 className="text-[14px] font-semibold">Recently resolved</h2>
            <span className="text-[10px] text-faint">From the activity trail</span>
          </div>
          <ol className="divide-y divide-hairline">
            {resolvedActivity.map((entry) => {
              const actor = memberById.get(entry.actorId)
              return (
                <li key={entry.id} className="flex items-start gap-2.5 px-4 py-2.5">
                  {actor ? <Avatar member={actor} size="xs" /> : null}
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] leading-5 text-muted">
                      <span className="font-medium text-ink">{actor?.name ?? 'Member'}</span> {entry.message}
                    </p>
                    <p className="text-[10px] text-faint">{formatTimestamp(entry.createdAt)}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Card>
      ) : null}
    </div>
  )
}
