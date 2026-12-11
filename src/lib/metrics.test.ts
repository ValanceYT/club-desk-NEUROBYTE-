/**
 * Selector tests.
 * These pin the meaning of "readiness", "overdue", and "needs attention" so the
 * dashboard, event cards, and workspace cannot drift apart.
 */
import { describe, expect, it } from 'vitest'
import type { ClubEvent, Task } from '../types'
import {
  calculateEventMetrics,
  calculateGlobalMetrics,
  getActiveBlockers,
  getEventReadiness,
  getMyOpenTasks,
  getPastEvents,
  getTasksNeedingAttention,
  getUpcomingEvents,
  summarizeEvent,
  summarizeEvents,
} from './metrics'

const TODAY = '2026-12-11'

function makeEvent(overrides: Partial<ClubEvent> = {}): ClubEvent {
  return {
    id: 'event-1',
    title: 'Test event',
    description: 'A test event',
    category: 'flagship',
    date: '2026-12-20',
    startTime: '10:00',
    endTime: '13:00',
    venue: 'Hall A',
    leadId: 'riya',
    createdAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  }
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    eventId: 'event-1',
    title: 'Test task',
    description: '',
    ownerId: 'ananya',
    dueDate: '2026-12-15',
    status: 'todo',
    priority: 'medium',
    blocker: null,
    notes: [],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('calculateEventMetrics', () => {
  it('counts statuses and only treats unfinished past work as overdue', () => {
    const metrics = calculateEventMetrics(
      [
        makeTask({ id: 't1', status: 'done', dueDate: '2026-12-01' }),
        makeTask({ id: 't2', status: 'todo', dueDate: TODAY }),
        makeTask({ id: 't3', status: 'in_progress', dueDate: '2026-12-10' }),
        makeTask({
          id: 't4',
          status: 'blocked',
          dueDate: '2026-12-18',
          blocker: { reason: 'Waiting', resolutionOwnerId: 'riya', flaggedAt: '2026-12-08T10:00:00.000Z' },
        }),
      ],
      'event-1',
      TODAY,
    )

    expect(metrics).toEqual({
      total: 4,
      done: 1,
      inProgress: 1,
      todo: 1,
      blocked: 1,
      overdue: 1,
      completedPct: 25,
    })
  })

  it('returns zero percent for an event with no tasks', () => {
    expect(calculateEventMetrics([], 'event-1', TODAY).completedPct).toBe(0)
  })
})

describe('getEventReadiness', () => {
  it('lets blockers outrank completion', () => {
    expect(
      getEventReadiness({ total: 4, done: 4, inProgress: 0, todo: 0, blocked: 1, overdue: 0, completedPct: 100 }),
    ).toEqual({ label: 'Blocked', tone: 'danger' })
  })

  it('flags overdue work as at risk', () => {
    expect(
      getEventReadiness({ total: 4, done: 3, inProgress: 0, todo: 1, blocked: 0, overdue: 1, completedPct: 75 }),
    ).toEqual({ label: 'At risk', tone: 'warning' })
  })

  it('reports no tasks, ready, on track, and planning', () => {
    expect(getEventReadiness({ total: 0, done: 0, inProgress: 0, todo: 0, blocked: 0, overdue: 0, completedPct: 0 })).toEqual({
      label: 'No tasks',
      tone: 'neutral',
    })
    expect(getEventReadiness({ total: 2, done: 2, inProgress: 0, todo: 0, blocked: 0, overdue: 0, completedPct: 100 })).toEqual({
      label: 'Ready',
      tone: 'success',
    })
    expect(getEventReadiness({ total: 5, done: 3, inProgress: 1, todo: 1, blocked: 0, overdue: 0, completedPct: 60 })).toEqual({
      label: 'On track',
      tone: 'success',
    })
    expect(getEventReadiness({ total: 5, done: 2, inProgress: 2, todo: 1, blocked: 0, overdue: 0, completedPct: 40 })).toEqual({
      label: 'In planning',
      tone: 'accent',
    })
  })
})

describe('event and blocker selectors', () => {
  it('sorts upcoming events with today included, and past events newest-first', () => {
    const events = [
      makeEvent({ id: 'past-old', date: '2026-10-01' }),
      makeEvent({ id: 'today', date: TODAY }),
      makeEvent({ id: 'future', date: '2027-02-01' }),
      makeEvent({ id: 'past-new', date: '2026-12-01' }),
    ]
    expect(getUpcomingEvents(events, TODAY).map((event) => event.id)).toEqual(['today', 'future'])
    expect(getPastEvents(events, TODAY).map((event) => event.id)).toEqual(['past-new', 'past-old'])
  })

  it('orders active blockers oldest-first and skips resolved tasks', () => {
    const tasks = [
      makeTask({
        id: 'newer',
        status: 'blocked',
        blocker: { reason: 'Newer', resolutionOwnerId: 'riya', flaggedAt: '2026-12-09T10:00:00.000Z' },
      }),
      makeTask({
        id: 'older',
        status: 'blocked',
        blocker: { reason: 'Older', resolutionOwnerId: 'riya', flaggedAt: '2026-12-02T10:00:00.000Z' },
      }),
      makeTask({ id: 'done', status: 'done' }),
    ]
    expect(getActiveBlockers(tasks).map((task) => task.id)).toEqual(['older', 'newer'])
  })

  it('builds event summaries sorted chronologically', () => {
    const summaries = summarizeEvents(
      [makeEvent({ id: 'b', date: '2027-01-10' }), makeEvent({ id: 'a', date: '2026-12-20' })],
      [makeTask({ eventId: 'a' })],
      TODAY,
    )
    expect(summaries.map((summary) => summary.event.id)).toEqual(['a', 'b'])
    expect(summarizeEvent(makeEvent({ id: 'a' }), [], TODAY).metrics.total).toBe(0)
  })
})

describe('personal work selectors', () => {
  const tasks = [
    makeTask({ id: 'late', ownerId: 'meera', dueDate: '2026-12-20' }),
    makeTask({ id: 'soon', ownerId: 'meera', dueDate: '2026-12-12' }),
    makeTask({ id: 'done', ownerId: 'meera', dueDate: '2026-12-01', status: 'done' }),
    makeTask({ id: 'other', ownerId: 'rohan', dueDate: '2026-12-13' }),
  ]

  it('returns only the member’s open work, soonest first', () => {
    expect(getMyOpenTasks(tasks, 'meera', TODAY).map((task) => task.id)).toEqual(['soon', 'late'])
  })

  it('surfaces due-soon and blocked work but not distant tasks', () => {
    const attention = getTasksNeedingAttention(
      [
        makeTask({ id: 'today', ownerId: 'meera', dueDate: TODAY }),
        makeTask({ id: 'in-three', ownerId: 'meera', dueDate: '2026-12-14' }),
        makeTask({ id: 'in-ten', ownerId: 'meera', dueDate: '2026-12-21' }),
        makeTask({
          id: 'blocked-far',
          ownerId: 'meera',
          dueDate: '2027-02-01',
          status: 'blocked',
          blocker: { reason: 'Stuck', resolutionOwnerId: 'riya', flaggedAt: '2026-12-01T10:00:00.000Z' },
        }),
      ],
      'meera',
      TODAY,
    )
    expect(attention.map((task) => task.id)).toEqual(['today', 'in-three', 'blocked-far'])
  })
})

describe('calculateGlobalMetrics', () => {
  it('aggregates workspace numbers for the active member', () => {
    const events = [makeEvent({ id: 'a', date: '2026-12-20' }), makeEvent({ id: 'b', date: '2026-11-01' })]
    const tasks = [
      makeTask({ id: 't1', eventId: 'a', ownerId: 'meera', status: 'done', dueDate: '2026-12-01' }),
      makeTask({ id: 't2', eventId: 'a', ownerId: 'meera', status: 'todo', dueDate: '2026-12-10' }),
      makeTask({ id: 't3', eventId: 'b', ownerId: 'rohan', status: 'blocked', dueDate: '2026-12-30' }),
    ]

    expect(calculateGlobalMetrics(events, tasks, 'meera', TODAY)).toEqual({
      upcomingEvents: 1,
      totalTasks: 3,
      doneTasks: 1,
      completedPct: 33,
      overdueTasks: 1,
      activeBlockers: 1,
      myOpenTasks: 1,
    })
  })
})
