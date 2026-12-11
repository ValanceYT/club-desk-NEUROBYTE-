/**
 * Event workspace Kanban board.
 * Four status columns with native drag-and-drop on desktop and a card that opens
 * the drawer for status changes on touch devices. Dropping into Blocked opens
 * the blocker capture dialog instead of silently changing status.
 */
import { useState } from 'react'
import { AlertTriangle, CalendarClock, MessageSquare, Plus } from 'lucide-react'
import type { Member, Task, TaskStatus } from '../../types'
import { TASK_STATUS_META, TASK_STATUS_ORDER } from '../../types'
import { cn } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { DueDate } from '../../components/tasks/TaskBits'

interface KanbanBoardProps {
  tasks: Task[]
  members: Member[]
  canManageTasks: boolean
  canMove: (task: Task) => boolean
  onOpenTask: (taskId: string) => void
  onAddTask: (status: TaskStatus) => void
  onMove: (task: Task, status: TaskStatus) => void
  onBlock: (task: Task) => void
}

const columnAccent: Record<TaskStatus, string> = {
  todo: 'bg-faint',
  in_progress: 'bg-accent',
  blocked: 'bg-danger',
  done: 'bg-success',
}

export function KanbanBoard({
  tasks,
  members,
  canManageTasks,
  canMove,
  onOpenTask,
  onAddTask,
  onMove,
  onBlock,
}: KanbanBoardProps) {
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null)
  const ownerById = new Map(members.map((member) => [member.id, member]))

  /** Routes drops into Blocked through the required blocker capture flow. */
  function handleDrop(status: TaskStatus, taskId: string) {
    setDragOver(null)
    const task = tasks.find((item) => item.id === taskId)
    if (!task || task.status === status) return
    if (!canMove(task)) return
    if (status === 'blocked') {
      onBlock(task)
      return
    }
    onMove(task, status)
  }

  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
      {TASK_STATUS_ORDER.map((status) => {
        const columnTasks = tasks
          .filter((task) => task.status === status)
          .sort((a, b) => {
            // Overdue/soonest work rises to the top of each column.
            return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title)
          })
        return (
          <section
            key={status}
            aria-label={`${TASK_STATUS_META[status].label} tasks`}
            onDragOver={(event) => {
              event.preventDefault()
              setDragOver(status)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragOver(null)
            }}
            onDrop={(event) => {
              event.preventDefault()
              const taskId = event.dataTransfer.getData('text/plain')
              if (taskId) handleDrop(status, taskId)
            }}
            className={cn(
              'flex min-h-[180px] flex-col rounded-2xl border border-hairline bg-surface-secondary/70 p-2 transition-colors duration-150',
              dragOver === status && 'border-accent/40 bg-accent-soft/40 ring-2 ring-accent/15',
            )}
          >
            <header className="flex items-center gap-2 px-1.5 py-1.5">
              <span className={cn('h-2 w-2 rounded-full', columnAccent[status])} aria-hidden="true" />
              <h2 className="text-[12px] font-semibold text-ink">{TASK_STATUS_META[status].label}</h2>
              <span className="tnum text-[10px] text-faint">{columnTasks.length}</span>
              <div className="ml-auto">
                {canManageTasks ? (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onAddTask(status)}
                    aria-label={`Add task to ${TASK_STATUS_META[status].label}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            </header>

            <div className="grid flex-1 content-start gap-2 py-1">
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => {
                  const owner = task.ownerId ? ownerById.get(task.ownerId) : null
                  const draggable = canMove(task)
                  return (
                    <button
                      key={task.id}
                      type="button"
                      draggable={draggable}
                      onDragStart={(event) => {
                        event.dataTransfer.setData('text/plain', task.id)
                        event.dataTransfer.effectAllowed = 'move'
                      }}
                      onClick={() => onOpenTask(task.id)}
                      className={cn(
                        'group w-full cursor-pointer rounded-xl border border-hairline bg-surface p-3 text-left shadow-card transition duration-150 ease-apple hover:shadow-raised active:scale-[0.99]',
                        draggable && 'cursor-grab active:cursor-grabbing',
                      )}
                      aria-label={`Open task ${task.title}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-[12px] font-semibold leading-[1.4] text-ink">{task.title}</p>
                        {task.priority === 'high' ? (
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" title="High priority" />
                        ) : null}
                      </div>

                      {task.blocker ? (
                        <p className="mt-1.5 line-clamp-2 rounded-md bg-danger-soft px-1.5 py-1 text-[10px] leading-4 text-danger-strong">
                          {task.blocker.reason}
                        </p>
                      ) : null}

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {owner ? (
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <Avatar member={owner} size="xs" className="h-5 w-5 text-[9px]" />
                            <span className="truncate text-[10px] text-muted">{owner.name.split(' ')[0]}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-faint">Unassigned</span>
                        )}
                        <span className="ml-auto flex items-center gap-2">
                          {task.notes.length > 0 ? (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-faint">
                              <MessageSquare className="h-3 w-3" aria-hidden="true" />
                              {task.notes.length}
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-hairline pt-2">
                        <DueDate date={task.dueDate} status={task.status} className="text-[10px]" />
                        <StatusBadge status={task.status} className="px-1.5 py-0.5 text-[9px]" />
                      </div>
                    </button>
                  )
                })
              ) : (
                <EmptyState
                  icon={status === 'blocked' ? AlertTriangle : CalendarClock}
                  title="Nothing here"
                  description={
                    status === 'blocked'
                      ? 'No blockers. Good news for the team.'
                      : canManageTasks
                        ? 'Add a task or drag one into this column.'
                        : 'Tasks assigned to you will appear here.'
                  }
                  compact
                  className="rounded-xl border border-dashed border-hairline"
                />
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
