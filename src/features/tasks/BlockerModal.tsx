/**
 * Blocker capture dialog.
 * Required whenever a task moves into Blocked: it enforces a short "what is
 * stuck" note and a named resolution owner. Reused by the Kanban drop target and
 * the task drawer.
 */
import { useId, useState, type FormEvent } from 'react'
import type { Task } from '../../types'
import { useClubDesk } from '../../store/clubDeskContext'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/toastContext'

interface BlockerModalProps {
  open: boolean
  onClose: () => void
  task: Task
}

export function BlockerModal({ open, onClose, task }: BlockerModalProps) {
  const { state, permissions, currentMember, flagBlocker } = useClubDesk()
  const { toast } = useToast()
  const formId = useId()
  // Members cannot resolve blockers, so a member's new blocker defaults to a
  // manager (preferably the event lead) rather than pointing back at themselves.
  const event = state.events.find((item) => item.id === task.eventId)
  const fallbackResolver = permissions.canResolveBlockers
    ? currentMember.id
    : (state.members.find((member) => member.id === event?.leadId && member.role !== 'member')?.id ??
      state.members.find((member) => member.role === 'admin')?.id ??
      currentMember.id)
  // Mounted only while open; existing blocker context is read once at mount.
  const [reason, setReason] = useState(task.blocker?.reason ?? '')
  const [resolutionOwnerId, setResolutionOwnerId] = useState(
    task.blocker?.resolutionOwnerId ?? fallbackResolver,
  )
  const [error, setError] = useState('')

  if (!open) return null

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const result = flagBlocker(task.id, reason, resolutionOwnerId)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast({
      title: 'Blocker flagged',
      description: 'It now appears in Active Blockers for the whole team.',
      tone: 'info',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task.blocker ? 'Update blocker' : 'Flag a blocker'}
      description={`${task.title} · The team will see what is stuck and who can unblock it.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" type="submit" form={formId} disabled={!permissions.canFlagBlocker(task)}>
            Save blocker
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-4">
        {!permissions.canFlagBlocker(task) ? (
          <Alert tone="locked">You can flag blockers on tasks assigned to you.</Alert>
        ) : null}
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <FormField
          label="What is stuck?"
          htmlFor={`${formId}-reason`}
          hint="Name the decision, asset, or approval that is holding the task up."
        >
          <Textarea
            id={`${formId}-reason`}
            value={reason}
            onChange={(input) => setReason(input.target.value)}
            placeholder="e.g. Auditorium AV clearance is pending from the Dean’s Office."
            maxLength={400}
            required
            autoFocus
          />
        </FormField>

        <FormField label="Who needs to resolve it?" htmlFor={`${formId}-owner`}>
          <Select
            id={`${formId}-owner`}
            value={resolutionOwnerId}
            onChange={(input) => setResolutionOwnerId(input.target.value)}
            required
          >
            {state.members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} · {member.title}
              </option>
            ))}
          </Select>
        </FormField>
      </form>
    </Modal>
  )
}
