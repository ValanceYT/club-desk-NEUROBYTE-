/**
 * Input validation for event and task forms.
 *
 * Validation is pure so both the UI and the store actions can use the same
 * rules. The store remains the final authority even if a form is bypassed.
 */
import type { ClubEvent, ClubDeskState, Priority, TaskStatus } from '../types'

export interface EventInput {
  title: string
  description: string
  category: ClubEvent['category']
  date: string
  startTime: string
  endTime: string
  venue: string
  leadId: string
}

export interface TaskInput {
  eventId: string
  title: string
  description: string
  ownerId: string | null
  dueDate: string
  status: TaskStatus
  priority: Priority
  blockerReason: string
  blockerResolutionOwnerId: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^\d{2}:\d{2}$/

/** Returns a friendly error message, or null when the event is valid. */
export function validateEventInput(input: EventInput, state: ClubDeskState): string | null {
  if (!input.title.trim()) return 'Add a name for the event.'
  if (input.title.trim().length > 90) return 'Keep the event name under 90 characters.'
  if (!input.description.trim()) return 'Add a short goal so the team knows what success looks like.'
  if (input.description.trim().length > 320) return 'Keep the goal under 320 characters.'
  if (!ISO_DATE.test(input.date) || Number.isNaN(new Date(`${input.date}T00:00:00Z`).valueOf())) {
    return 'Choose a valid event date.'
  }
  if (!TIME.test(input.startTime) || !TIME.test(input.endTime)) return 'Choose valid start and end times.'
  if (input.endTime <= input.startTime) return 'The end time must be after the start time.'
  if (!input.venue.trim()) return 'Add a venue.'
  if (!state.members.some((member) => member.id === input.leadId)) return 'Choose an event lead.'
  return null
}

/** Returns a friendly error message, or null when the task is valid. */
export function validateTaskInput(input: TaskInput, state: ClubDeskState): string | null {
  if (!input.title.trim()) return 'Add a task name.'
  if (input.title.trim().length > 120) return 'Keep the task name under 120 characters.'
  if (input.description.length > 500) return 'Keep the task notes under 500 characters.'
  if (!state.events.some((event) => event.id === input.eventId)) return 'This event no longer exists.'
  if (input.ownerId && !state.members.some((member) => member.id === input.ownerId)) {
    return 'Choose a valid owner.'
  }
  if (!ISO_DATE.test(input.dueDate) || Number.isNaN(new Date(`${input.dueDate}T00:00:00Z`).valueOf())) {
    return 'Choose a valid due date.'
  }
  if (input.status === 'blocked') {
    if (!input.blockerReason.trim()) return 'Explain what is stuck so the team can help.'
    if (input.blockerReason.trim().length > 400) return 'Keep the blocker note under 400 characters.'
    if (!state.members.some((member) => member.id === input.blockerResolutionOwnerId)) {
      return 'Choose who needs to resolve the blocker.'
    }
  }
  return null
}
