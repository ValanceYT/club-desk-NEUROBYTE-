/**
 * Reducer tests.
 * The reducer is the only place workspace arrays change, so these tests cover
 * each transition plus the stale-reference guards used by real UI races.
 */
import { describe, expect, it } from 'vitest'
import type { ActivityEntry, ClubDeskState, ClubEvent, Task } from '../types'
import { createSeedState } from '../data/seed'
import { clubDeskReducer, type ClubDeskAction } from './reducer'

const state: ClubDeskState = createSeedState(new Date(2026, 11, 11, 12, 0, 0))

function activity(id: string): ActivityEntry {
  return {
    id,
    eventId: 'synapse-26',
    taskId: null,
    actorId: 'riya',
    kind: 'task_updated',
    message: `activity ${id}`,
    createdAt: '2026-12-11T10:00:00.000Z',
  }
}

function event(overrides: Partial<ClubEvent> = {}): ClubEvent {
  return { ...state.events[0], id: 'new-event', title: 'New event', ...overrides }
}

function task(overrides: Partial<Task> = {}): Task {
  return { ...state.tasks[0], id: 'new-task', title: 'New task', ...overrides }
}

describe('identity and theme actions', () => {
  it('switches to a known member and ignores unknown IDs', () => {
    const switched = clubDeskReducer(state, { type: 'switch_member', memberId: 'meera' })
    expect(switched.currentMemberId).toBe('meera')
    expect(clubDeskReducer(state, { type: 'switch_member', memberId: 'ghost' })).toBe(state)
  })

  it('stores the theme without touching content', () => {
    const dark = clubDeskReducer(state, { type: 'set_theme', theme: 'dark' })
    expect(dark.theme).toBe('dark')
    expect(dark.tasks).toBe(state.tasks)
  })
})

describe('event actions', () => {
  it('appends a created event and its activity', () => {
    const next = clubDeskReducer(state, {
      type: 'create_event',
      event: event(),
      activity: activity('event-created'),
    })
    expect(next.events.at(-1)?.id).toBe('new-event')
    expect(next.activity[0].id).toBe('event-created')
  })

  it('replaces an edited event by ID and ignores nothing else', () => {
    const edited = { ...state.events[0], title: 'Renamed festival' }
    const next = clubDeskReducer(state, {
      type: 'update_event',
      event: edited,
      activity: activity('event-updated'),
    })
    expect(next.events).toHaveLength(state.events.length)
    expect(next.events[0].title).toBe('Renamed festival')
    expect(next.events[1]).toBe(state.events[1])
  })
})

describe('task actions', () => {
  it('appends a created task and prepends activity', () => {
    const next = clubDeskReducer(state, {
      type: 'create_task',
      task: task(),
      activity: activity('task-created'),
    })
    expect(next.tasks.at(-1)?.id).toBe('new-task')
    expect(next.activity[0].id).toBe('task-created')
  })

  it('replaces an existing task and keeps array order', () => {
    const index = 3
    const edited = { ...state.tasks[index], title: 'Updated title' }
    const next = clubDeskReducer(state, {
      type: 'update_task',
      task: edited,
      activity: activity('task-updated'),
    })
    expect(next.tasks[index].title).toBe('Updated title')
    expect(next.tasks).toHaveLength(state.tasks.length)
    expect(next.activity[0].id).toBe('task-updated')
  })

  it('ignores an update for a task that no longer exists', () => {
    const result = clubDeskReducer(state, {
      type: 'update_task',
      task: task({ id: 'deleted-task' }),
      activity: activity('stale'),
    })
    expect(result).toBe(state)
  })

  it('deletes only the requested task', () => {
    const target = state.tasks[0]
    const next = clubDeskReducer(state, {
      type: 'delete_task',
      taskId: target.id,
      activity: activity('task-deleted'),
    })
    expect(next.tasks).toHaveLength(state.tasks.length - 1)
    expect(next.tasks.some((item) => item.id === target.id)).toBe(false)
    expect(next.activity[0].id).toBe('task-deleted')
  })

  it('ignores a delete for an unknown ID but still records the audit entry', () => {
    const next = clubDeskReducer(state, {
      type: 'delete_task',
      taskId: 'ghost',
      activity: activity('delete-ghost'),
    })
    expect(next.tasks).toStrictEqual(state.tasks)
    expect(next.activity[0].id).toBe('delete-ghost')
  })
})

describe('activity cap', () => {
  it('never grows the audit trail beyond 250 entries', () => {
    const noisy: ClubDeskState = {
      ...state,
      activity: Array.from({ length: 250 }, (_, index) => activity(`old-${index}`)),
    }
    const next = clubDeskReducer(noisy, {
      type: 'create_task',
      task: task(),
      activity: activity('newest'),
    })
    expect(next.activity).toHaveLength(250)
    expect(next.activity[0].id).toBe('newest')
    expect(next.activity.some((entry) => entry.id === 'old-249')).toBe(false)
  })
})

describe('reset_demo', () => {
  it('replaces the whole workspace with the supplied state', () => {
    const fresh = createSeedState(new Date(2027, 0, 1, 12, 0, 0))
    const next = clubDeskReducer(state, { type: 'reset_demo', state: fresh })
    expect(next).toBe(fresh)
  })
})

describe('unknown actions', () => {
  it('returns the same state reference', () => {
    const unknown = { type: 'not_a_real_action' } as unknown as ClubDeskAction
    expect(clubDeskReducer(state, unknown)).toBe(state)
  })
})
