/**
 * Task detail drawer.
 * The single place to inspect a task, change status, add progress notes, read
 * the activity trail, resolve blockers, and (for managers) edit or delete.
 */
import { useId, useMemo, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Pencil,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import type { TaskStatus } from '../../types'
import { TASK_STATUS_META, TASK_STATUS_ORDER } from '../../types'
import { formatAge, formatDate, formatTimestamp } from '../../lib/date'
import { getPermissions, permissionHint } from '../../lib/permissions'
import { useClubDesk } from '../../store/clubDeskContext'
import { cn } from '../../lib/utils'
import { Alert } from '../ui/Alert'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Drawer } from '../ui/Drawer'
import { PriorityBadge, StatusBadge } from '../ui/Badge'
import { SegmentedControl } from '../ui/SegmentedControl'
import { useToast } from '../ui/toastContext'
import { BlockerModal } from '../../features/tasks/BlockerModal'
import { TaskFormModal } from '../../features/tasks/TaskFormModal'
import { DueDate, TaskOwner } from './TaskBits'

interface TaskDrawerProps {
  taskId: string | null
  onClose: () => void
}

export function TaskDrawer({ taskId, onClose }: TaskDrawerProps) {
  const { state, currentMember, moveTask, addNote, deleteTask, resolveBlocker } = useClubDesk()
  const { toast } = useToast()
  const noteId = useId()
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState(false)
  const [blockerOpen, setBlockerOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const task = useMemo(
    () => (taskId ? state.tasks.find((item) => item.id === taskId) ?? null : null),
    [state.tasks, taskId],
  )
  const event = task ? state.events.find((item) => item.id === task.eventId) ?? null : null
  const owner = task?.ownerId ? state.members.find((member) => member.id === task.ownerId) : null
  const resolver = task?.blocker
    ? state.members.find((member) => member.id === task.blocker?.resolutionOwnerId)
    : null
  const permissions = getPermissions(currentMember)
  const canWork = task ? permissions.canMoveTask(task) : false
  const canResolve = permissions.canResolveBlockers
  const taskActivity = useMemo(
    () => state.activity.filter((entry) => entry.taskId === taskId),
    [state.activity, taskId],
  )

  // The host keys this component by task ID, so a new inspection always mounts
  // with empty note/edit state instead of carrying over the previous task.
  if (!task || !event) return null

  function changeStatus(status: TaskStatus) {
    if (!task) return
    if (status === 'blocked') {
      setBlockerOpen(true)
      return
    }
    const result = moveTask(task.id, status)
    if (!result.ok) {
      toast({ title: 'Could not update task', description: result.error, tone: 'error' })
      return
    }
    toast({ title: `Moved to ${TASK_STATUS_META[status].label}`, tone: 'success' })
  }

  function submitNote(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault()
    if (!task) return
    const result = addNote(task.id, note)
    if (!result.ok) {
      toast({ title: 'Could not add note', description: result.error, tone: 'error' })
      return
    }
    setNote('')
    toast({ title: 'Progress note added', tone: 'success' })
  }

  function resolve() {
    if (!task) return
    const result = resolveBlocker(task.id)
    if (!result.ok) {
      toast({ title: 'Could not resolve blocker', description: result.error, tone: 'error' })
      return
    }
    toast({
      title: 'Blocker resolved',
      description: 'The task is back in progress and removed from Active Blockers.',
      tone: 'success',
    })
  }

  return (
    <>
      <Drawer
        open={Boolean(task)}
        onClose={onClose}
        title={task.title}
        eyebrow={event.title}
        footer={
          permissions.canEditTasks ? (
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete task ${task.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit task
              </Button>
            </div>
          ) : canWork ? (
            <p className="text-center text-xs text-muted">
              {task.status === 'blocked'
                ? 'Assigned to you · add notes while a lead resolves the blocker.'
                : 'Assigned to you · update status, add notes, or flag a blocker.'}
            </p>
          ) : (
            <p className="text-center text-xs text-muted">Read-only view · update tasks assigned to you</p>
          )
        }
      >
        <div className="grid gap-6">
          {/* Status + schedule summary */}
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span className="text-xs text-faint">·</span>
            <DueDate date={task.dueDate} status={task.status} />
          </div>

          {task.description ? (
            <p className="whitespace-pre-wrap text-sm leading-6 text-muted">{task.description}</p>
          ) : null}

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-hairline bg-surface-secondary p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">Owner</p>
              <div className="mt-1.5">
                <TaskOwner member={owner} size="sm" />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">Due</p>
              <p className="tnum mt-1.5 text-xs text-muted">{formatDate(task.dueDate)}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">Event</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
                <CalendarDays className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
                {event.title}
              </p>
            </div>
          </div>

          {/* Status control */}
          <section aria-labelledby="task-status-heading">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 id="task-status-heading" className="text-[13px] font-semibold text-ink">
                Status
              </h3>
              {!canWork ? (
                <span className="text-[11px] text-faint">Assigned to {owner?.name ?? 'someone else'}</span>
              ) : null}
            </div>
            {canWork && (task.status !== 'blocked' || canResolve) ? (
              <SegmentedControl
                options={TASK_STATUS_ORDER.map((status) => ({
                  value: status,
                  label: TASK_STATUS_META[status].shortLabel,
                }))}
                value={task.status}
                onChange={changeStatus}
                ariaLabel="Update task status"
                className="w-full"
              />
            ) : (
              <Alert tone="locked">
                {task.status === 'blocked' && canWork
                  ? 'A team lead needs to resolve this blocker before the task can move.'
                  : permissionHint(currentMember, task)}
              </Alert>
            )}
          </section>

          {/* Blocker detail */}
          {task.blocker ? (
            <section aria-labelledby="task-blocker-heading" className="rounded-xl border border-danger/20 bg-danger-soft/70 p-4">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger-strong">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 id="task-blocker-heading" className="text-[13px] font-semibold text-danger-strong">
                      Blocked for {formatAge(task.blocker.flaggedAt)}
                    </h3>
                    {canResolve ? (
                      <Button variant="soft" size="sm" onClick={resolve}>
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Resolve
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-5 text-ink">{task.blocker.reason}</p>
                  <p className="mt-2 text-[11px] text-muted">
                    Needs resolution from{' '}
                    <span className="font-medium text-ink">{resolver?.name ?? 'a team lead'}</span>
                  </p>
                  {canWork ? (
                    <button
                      type="button"
                      onClick={() => setBlockerOpen(true)}
                      className="mt-2 text-[11px] font-medium text-danger-strong underline decoration-danger/30 underline-offset-2 hover:decoration-danger"
                    >
                      Update blocker note
                    </button>
                  ) : null}
                </div>
              </div>
            </section>
          ) : canWork ? (
            <button
              type="button"
              onClick={() => setBlockerOpen(true)}
              className="flex w-full items-center gap-2 rounded-xl border border-dashed border-hairline px-3 py-2.5 text-left text-xs font-medium text-muted transition hover:border-danger/30 hover:bg-danger-soft/40 hover:text-danger-strong"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Flag a blocker
            </button>
          ) : null}

          {/* Notes */}
          <section aria-labelledby="task-notes-heading">
            <div className="mb-2 flex items-center justify-between">
              <h3 id="task-notes-heading" className="text-[13px] font-semibold text-ink">
                Progress notes
              </h3>
              <span className="tnum text-[11px] text-faint">{task.notes.length}</span>
            </div>
            {task.notes.length > 0 ? (
              <ol className="space-y-3">
                {task.notes.map((entry) => {
                  const author = state.members.find((member) => member.id === entry.authorId)
                  return (
                    <li key={entry.id} className="flex gap-2.5">
                      {author ? <Avatar member={author} size="xs" /> : null}
                      <div className="min-w-0 flex-1 rounded-xl border border-hairline bg-surface-secondary px-3 py-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-[11px] font-semibold text-ink">{author?.name ?? 'Member'}</p>
                          <p className="text-[10px] text-faint">{formatTimestamp(entry.createdAt)}</p>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted">{entry.body}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="rounded-xl border border-dashed border-hairline px-3 py-3 text-xs text-faint">
                No progress notes yet.
              </p>
            )}

            {canWork ? (
              <form onSubmit={submitNote} className="mt-3 grid gap-2">
                <label htmlFor={noteId} className="sr-only">
                  Add a progress note
                </label>
                <textarea
                  id={noteId}
                  value={note}
                  onChange={(input) => setNote(input.target.value)}
                  placeholder="Share a short update for the team…"
                  maxLength={1000}
                  className="min-h-[72px] w-full resize-y rounded-xl border border-hairline bg-surface px-3 py-2.5 text-sm text-ink transition placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" type="submit" disabled={!note.trim()}>
                    Add note
                  </Button>
                </div>
              </form>
            ) : null}
          </section>

          {/* Audit trail */}
          <section aria-labelledby="task-activity-heading">
            <h3 id="task-activity-heading" className="mb-2 text-[13px] font-semibold text-ink">
              Activity
            </h3>
            {taskActivity.length > 0 ? (
              <ol className="space-y-2.5">
                {taskActivity.slice(0, 12).map((entry) => {
                  const actor = state.members.find((member) => member.id === entry.actorId)
                  return (
                    <li key={entry.id} className="flex items-start gap-2 text-xs text-muted">
                      <span
                        className={cn(
                          'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                          entry.kind === 'blocker_flagged'
                            ? 'bg-danger'
                            : entry.kind === 'blocker_resolved'
                              ? 'bg-success'
                              : entry.kind === 'status_changed'
                                ? 'bg-accent'
                                : 'bg-faint',
                        )}
                        aria-hidden="true"
                      />
                      <p className="min-w-0 flex-1 leading-5">
                        <span className="font-medium text-ink">{actor?.name ?? 'Member'}</span> {entry.message}
                        <span className="ml-1 text-[10px] text-faint">· {formatTimestamp(entry.createdAt)}</span>
                      </p>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="text-xs text-faint">No activity recorded yet.</p>
            )}
          </section>

          {task.status === 'done' ? (
            <div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2.5 text-xs font-medium text-success-strong">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              This task is complete.
            </div>
          ) : null}
        </div>
      </Drawer>

      {editing ? (
        <TaskFormModal open onClose={() => setEditing(false)} event={event} task={task} />
      ) : null}
      {blockerOpen ? <BlockerModal open onClose={() => setBlockerOpen(false)} task={task} /> : null}
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this task?"
        description={`“${task.title}” and its blocker state will be removed from ${event.title}. This cannot be undone.`}
        confirmLabel="Delete task"
        onConfirm={() => {
          const result = deleteTask(task.id)
          if (!result.ok) {
            toast({ title: 'Could not delete task', description: result.error, tone: 'error' })
            return
          }
          toast({ title: 'Task deleted', tone: 'success' })
          onClose()
        }}
      />
    </>
  )
}
