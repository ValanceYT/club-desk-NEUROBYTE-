/**
 * Create / edit task form.
 * Managers assign owners and structural fields. Selecting "Blocked" reveals the
 * required blocker note and resolution owner so blocker data can never be empty.
 */
import { useId, useState, type FormEvent } from 'react'
import { addDaysISO, todayISO } from '../../lib/date'
import type { ClubEvent, Priority, Task, TaskStatus } from '../../types'
import { PRIORITY_META, TASK_STATUS_META, TASK_STATUS_ORDER } from '../../types'
import { useClubDesk } from '../../store/clubDeskContext'
import type { TaskInput } from '../../lib/validation'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/toastContext'

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  event: ClubEvent
  task?: Task | null
  defaultStatus?: TaskStatus
  onSaved?: (task: Task) => void
}

function draftFor(
  event: ClubEvent,
  task: Task | null,
  defaultStatus: TaskStatus,
  currentMemberId: string,
): TaskInput {
  if (task) {
    return {
      eventId: task.eventId,
      title: task.title,
      description: task.description,
      ownerId: task.ownerId,
      dueDate: task.dueDate,
      status: task.status,
      priority: task.priority,
      blockerReason: task.blocker?.reason ?? '',
      blockerResolutionOwnerId: task.blocker?.resolutionOwnerId ?? currentMemberId,
    }
  }
  return {
    eventId: event.id,
    title: '',
    description: '',
    ownerId: currentMemberId,
    dueDate: event.date >= todayISO() ? event.date : addDaysISO(todayISO(), 3),
    status: defaultStatus,
    priority: 'medium',
    blockerReason: '',
    blockerResolutionOwnerId: currentMemberId,
  }
}

export function TaskFormModal({
  open,
  onClose,
  event,
  task,
  defaultStatus = 'todo',
  onSaved,
}: TaskFormModalProps) {
  const { state, currentMember, permissions, createTask, updateTask } = useClubDesk()
  const { toast } = useToast()
  const formId = useId()
  // Mounted only while open, so this initializer creates each new draft once.
  const [draft, setDraft] = useState<TaskInput>(() =>
    draftFor(event, task ?? null, defaultStatus, currentMember.id),
  )
  const [error, setError] = useState('')

  if (!open) return null
  if (!permissions.canCreateTasks && !permissions.canEditTasks) return null

  function update<K extends keyof TaskInput>(field: K, value: TaskInput[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault()
    setError('')
    const result = task ? updateTask(task.id, draft) : createTask(draft)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast({
      title: task ? 'Task updated' : 'Task added',
      description: task ? `“${result.value.title}” was saved.` : `“${result.value.title}” is on the board.`,
      tone: 'success',
    })
    onSaved?.(result.value)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'Add task'}
      description={`${event.title} · ${permissions.canAssignOwners ? 'Assign an owner, due date, and status.' : 'Task details'}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form={formId}>
            {task ? 'Save task' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-4">
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <FormField label="Task name" htmlFor={`${formId}-title`}>
          <Input
            id={`${formId}-title`}
            value={draft.title}
            onChange={(input) => update('title', input.target.value)}
            placeholder="e.g. Confirm auditorium AV clearance"
            maxLength={120}
            required
            autoFocus
          />
        </FormField>

        <FormField label="Context" htmlFor={`${formId}-description`} optional>
          <Textarea
            id={`${formId}-description`}
            value={draft.description}
            onChange={(input) => update('description', input.target.value)}
            placeholder="What does done look like? Add links or constraints here."
            maxLength={500}
            className="min-h-[80px]"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Owner" htmlFor={`${formId}-owner`}>
            <Select
              id={`${formId}-owner`}
              value={draft.ownerId ?? ''}
              onChange={(input) => update('ownerId', input.target.value || null)}
            >
              <option value="">Unassigned</option>
              {state.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} · {member.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Due date" htmlFor={`${formId}-due`}>
            <Input
              id={`${formId}-due`}
              type="date"
              value={draft.dueDate}
              onChange={(input) => update('dueDate', input.target.value)}
              required
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Status" htmlFor={`${formId}-status`}>
            <Select
              id={`${formId}-status`}
              value={draft.status}
              onChange={(input) => update('status', input.target.value as TaskStatus)}
            >
              {TASK_STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {TASK_STATUS_META[status].label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Priority" htmlFor={`${formId}-priority`}>
            <Select
              id={`${formId}-priority`}
              value={draft.priority}
              onChange={(input) => update('priority', input.target.value as Priority)}
            >
              {(Object.keys(PRIORITY_META) as Priority[]).map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_META[priority].label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        {draft.status === 'blocked' ? (
          <div className="grid gap-4 rounded-xl border border-danger/20 bg-danger-soft/60 p-4">
            <div>
              <p className="text-[13px] font-semibold text-danger-strong">Blocker details</p>
              <p className="mt-0.5 text-xs leading-5 text-muted">
                Explain what is stuck and who is accountable for unblocking it. This appears in
                the Active Blockers panel immediately.
              </p>
            </div>
            <FormField label="What is stuck?" htmlFor={`${formId}-blocker`}>
              <Textarea
                id={`${formId}-blocker`}
                value={draft.blockerReason}
                onChange={(input) => update('blockerReason', input.target.value)}
                placeholder="e.g. Auditorium AV clearance is pending from the Dean’s Office."
                maxLength={400}
                required
                className="min-h-[76px]"
              />
            </FormField>
            <FormField label="Who needs to resolve it?" htmlFor={`${formId}-resolver`}>
              <Select
                id={`${formId}-resolver`}
                value={draft.blockerResolutionOwnerId}
                onChange={(input) => update('blockerResolutionOwnerId', input.target.value)}
                required
              >
                {state.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} · {member.title}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        ) : null}
      </form>
    </Modal>
  )
}
