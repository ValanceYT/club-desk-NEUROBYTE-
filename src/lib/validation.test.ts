/**
 * Form validation tests.
 * The store calls these same functions, so testing them here protects both the
 * inline form errors and the data layer from malformed input.
 */
import { describe, expect, it } from 'vitest'
import type { ClubDeskState } from '../types'
import { createSeedState } from '../data/seed'
import { validateEventInput, validateTaskInput, type EventInput, type TaskInput } from './validation'

const state: ClubDeskState = createSeedState(new Date(2026, 11, 11, 12, 0, 0))

const validEvent: EventInput = {
  title: 'Spring Hackathon',
  description: 'Ship a small project in one day.',
  category: 'flagship',
  date: '2027-03-14',
  startTime: '09:00',
  endTime: '18:00',
  venue: 'Main Auditorium',
  leadId: state.members[0].id,
}

const validTask: TaskInput = {
  eventId: state.events[0].id,
  title: 'Book the auditorium',
  description: 'Confirm the date and AV package.',
  ownerId: state.members[1].id,
  dueDate: '2027-02-01',
  status: 'todo',
  priority: 'high',
  blockerReason: '',
  blockerResolutionOwnerId: state.members[0].id,
}

describe('validateEventInput', () => {
  it('accepts a complete event', () => {
    expect(validateEventInput(validEvent, state)).toBeNull()
  })

  it('requires a name, goal, venue, and lead', () => {
    expect(validateEventInput({ ...validEvent, title: '   ' }, state)).toContain('name')
    expect(validateEventInput({ ...validEvent, description: '' }, state)).toContain('goal')
    expect(validateEventInput({ ...validEvent, venue: '' }, state)).toContain('venue')
    expect(validateEventInput({ ...validEvent, leadId: 'ghost' }, state)).toContain('lead')
  })

  it('rejects invalid dates and reversed schedules', () => {
    expect(validateEventInput({ ...validEvent, date: '14-03-2027' }, state)).toContain('date')
    expect(validateEventInput({ ...validEvent, endTime: '08:00' }, state)).toContain('after the start')
  })

  it('enforces length limits', () => {
    expect(validateEventInput({ ...validEvent, title: 'x'.repeat(91) }, state)).toContain('90')
    expect(validateEventInput({ ...validEvent, description: 'x'.repeat(321) }, state)).toContain('320')
  })
})

describe('validateTaskInput', () => {
  it('accepts a normal task and an unassigned owner', () => {
    expect(validateTaskInput(validTask, state)).toBeNull()
    expect(validateTaskInput({ ...validTask, ownerId: null }, state)).toBeNull()
  })

  it('rejects missing events, invalid owners, and bad dates', () => {
    expect(validateTaskInput({ ...validTask, eventId: 'missing' }, state)).toContain('event')
    expect(validateTaskInput({ ...validTask, ownerId: 'ghost' }, state)).toContain('owner')
    expect(validateTaskInput({ ...validTask, dueDate: 'soon' }, state)).toContain('due date')
  })

  it('requires blocker context when status is blocked', () => {
    expect(validateTaskInput({ ...validTask, status: 'blocked' }, state)).toContain('stuck')
    expect(
      validateTaskInput(
        { ...validTask, status: 'blocked', blockerReason: 'Waiting on the Dean', blockerResolutionOwnerId: 'ghost' },
        state,
      ),
    ).toContain('resolve')
    expect(
      validateTaskInput(
        {
          ...validTask,
          status: 'blocked',
          blockerReason: 'Waiting on the Dean',
          blockerResolutionOwnerId: state.members[0].id,
        },
        state,
      ),
    ).toBeNull()
  })

  it('enforces task and note limits', () => {
    expect(validateTaskInput({ ...validTask, title: 'x'.repeat(121) }, state)).toContain('120')
    expect(validateTaskInput({ ...validTask, description: 'x'.repeat(501) }, state)).toContain('500')
  })
})
