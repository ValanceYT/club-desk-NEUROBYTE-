/**
 * Create / edit event form.
 * A manager-only surface with a compact two-column schedule row. The form keeps
 * its own draft state and hands validated input to the store, which performs the
 * final permission and shape checks.
 */
import { useId, useState, type FormEvent } from 'react'
import { addDaysISO, todayISO } from '../../lib/date'
import type { ClubEvent, EventCategory } from '../../types'
import { EVENT_CATEGORY_META } from '../../types'
import { useClubDesk } from '../../store/clubDeskContext'
import type { EventInput } from '../../lib/validation'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/toastContext'

interface EventFormModalProps {
  open: boolean
  onClose: () => void
  event?: ClubEvent | null
  onSaved?: (event: ClubEvent) => void
}

function draftFor(event: ClubEvent | null, currentMemberId: string): EventInput {
  if (event) {
    return {
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      leadId: event.leadId,
    }
  }
  return {
    title: '',
    description: '',
    category: 'flagship',
    date: addDaysISO(todayISO(), 21),
    startTime: '10:00',
    endTime: '13:00',
    venue: '',
    leadId: currentMemberId,
  }
}

export function EventFormModal({ open, onClose, event, onSaved }: EventFormModalProps) {
  const { state, currentMember, permissions, createEvent, updateEvent } = useClubDesk()
  const { toast } = useToast()
  const formId = useId()
  // The parent mounts this component only while the dialog is open, so the
  // initializer is the single source of truth for a fresh draft.
  const [draft, setDraft] = useState<EventInput>(() => draftFor(event ?? null, currentMember.id))
  const [error, setError] = useState('')

  if (!open) return null
  if (!permissions.canCreateEvents && !permissions.canEditEvents) return null

  function update<K extends keyof EventInput>(field: K, value: EventInput[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault()
    setError('')
    const result = event ? updateEvent(event.id, draft) : createEvent(draft)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast({
      title: event ? 'Event updated' : 'Event created',
      description: `“${result.value.title}” is ready in the workspace.`,
      tone: 'success',
    })
    onSaved?.(result.value)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={event ? 'Edit event' : 'New event'}
      description={
        event
          ? 'Update the schedule, lead, or venue. Tasks stay attached to this event.'
          : 'Set up the event shell now; tasks can be added from the event workspace.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form={formId}>
            {event ? 'Save changes' : 'Create event'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-4">
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <FormField label="Event name" htmlFor={`${formId}-title`}>
          <Input
            id={`${formId}-title`}
            value={draft.title}
            onChange={(input) => update('title', input.target.value)}
            placeholder="e.g. Annual Tech Fest — Synapse ’27"
            maxLength={90}
            required
            autoFocus
          />
        </FormField>

        <FormField
          label="Goal"
          htmlFor={`${formId}-goal`}
          hint="One sentence the team can use to judge whether the event worked."
        >
          <Textarea
            id={`${formId}-goal`}
            value={draft.description}
            onChange={(input) => update('description', input.target.value)}
            placeholder="What should this event achieve for students?"
            maxLength={320}
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date" htmlFor={`${formId}-date`}>
            <Input
              id={`${formId}-date`}
              type="date"
              value={draft.date}
              onChange={(input) => update('date', input.target.value)}
              required
            />
          </FormField>
          <FormField label="Category" htmlFor={`${formId}-category`}>
            <Select
              id={`${formId}-category`}
              value={draft.category}
              onChange={(input) => update('category', input.target.value as EventCategory)}
            >
              {(Object.keys(EVENT_CATEGORY_META) as EventCategory[]).map((category) => (
                <option key={category} value={category}>
                  {EVENT_CATEGORY_META[category].label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Starts" htmlFor={`${formId}-start`}>
            <Input
              id={`${formId}-start`}
              type="time"
              value={draft.startTime}
              onChange={(input) => update('startTime', input.target.value)}
              required
            />
          </FormField>
          <FormField label="Ends" htmlFor={`${formId}-end`}>
            <Input
              id={`${formId}-end`}
              type="time"
              value={draft.endTime}
              onChange={(input) => update('endTime', input.target.value)}
              required
            />
          </FormField>
        </div>

        <FormField label="Venue" htmlFor={`${formId}-venue`}>
          <Input
            id={`${formId}-venue`}
            value={draft.venue}
            onChange={(input) => update('venue', input.target.value)}
            placeholder="e.g. Main Auditorium"
            maxLength={120}
            required
          />
        </FormField>

        <FormField label="Event lead" htmlFor={`${formId}-lead`} hint="The person accountable for event day.">
          <Select
            id={`${formId}-lead`}
            value={draft.leadId}
            onChange={(input) => update('leadId', input.target.value)}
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
