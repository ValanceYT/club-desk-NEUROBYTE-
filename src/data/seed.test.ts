/**
 * Seed integrity tests.
 * The demo must always open with something meaningful: upcoming events, overdue
 * work, and blockers with named owners. These tests protect that first-run
 * experience as well as the relational integrity selectors rely on.
 */
import { describe, expect, it } from 'vitest'
import { createSeedState } from './seed'
import { STATE_VERSION } from '../types'
import { addDaysISO, isOverdue, todayISO } from '../lib/date'
import { isValidState } from '../lib/storage'

const reference = new Date(2026, 11, 11, 12, 0, 0)
const today = todayISO(reference)
const state = createSeedState(reference)

describe('determinism and schema', () => {
  it('is deterministic for a fixed reference date', () => {
    expect(createSeedState(reference)).toEqual(state)
  })

  it('produces a valid, storable workspace', () => {
    expect(isValidState(state)).toBe(true)
    expect(state.version).toBe(STATE_VERSION)
    expect(state.theme).toBe('light')
    expect(state.seededAt).toBeTruthy()
  })

  it('starts on the Secretary / Admin seat', () => {
    const current = state.members.find((member) => member.id === state.currentMemberId)
    expect(current?.role).toBe('admin')
    expect(current?.name).toBe('Riya Sharma')
  })

  it('has unique IDs for every entity', () => {
    const ids = [
      ...state.members.map((member) => member.id),
      ...state.events.map((event) => event.id),
      ...state.tasks.map((task) => task.id),
      ...state.tasks.flatMap((task) => task.notes.map((note) => note.id)),
      ...state.activity.map((entry) => entry.id),
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('required demo events', () => {
  it('includes the three briefed events and a past workshop', () => {
    const titles = state.events.map((event) => event.title)
    expect(titles).toContain("Annual Tech Fest — Synapse '26")
    expect(titles).toContain("Freshers' Orientation & Club Fair")
    expect(titles).toContain('AI & Robotics Hands-On Workshop')
    expect(titles).toContain('Design Systems 101')
  })

  it('keeps a realistic mix of upcoming, imminent, and past events', () => {
    const dates = state.events.map((event) => event.date)
    expect(dates.some((date) => date > today)).toBe(true)
    expect(dates.some((date) => date < today)).toBe(true)
    expect(Math.min(...dates.map((date) => Math.abs(daysFrom(date))))).toBeLessThanOrEqual(7)
  })

  it('assigns every event a real lead and a valid schedule', () => {
    const memberIds = new Set(state.members.map((member) => member.id))
    for (const event of state.events) {
      expect(memberIds.has(event.leadId)).toBe(true)
      expect(event.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(event.startTime).toMatch(/^\d{2}:\d{2}$/)
      expect(event.endTime > event.startTime).toBe(true)
      expect(event.title.length).toBeGreaterThan(0)
      expect(event.venue.length).toBeGreaterThan(0)
    }
  })
})

describe('task integrity', () => {
  it('links every task to a seeded event and a real (or absent) owner', () => {
    const eventIds = new Set(state.events.map((event) => event.id))
    const memberIds = new Set(state.members.map((member) => member.id))
    for (const task of state.tasks) {
      expect(eventIds.has(task.eventId)).toBe(true)
      if (task.ownerId) expect(memberIds.has(task.ownerId)).toBe(true)
      expect(task.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(task.title.length).toBeGreaterThan(0)
    }
  })

  it('keeps blocker data present exactly when a task is blocked', () => {
    const memberIds = new Set(state.members.map((member) => member.id))
    for (const task of state.tasks) {
      if (task.status === 'blocked') {
        expect(task.blocker).not.toBeNull()
        expect(task.blocker?.reason.trim().length).toBeGreaterThan(0)
        expect(memberIds.has(task.blocker?.resolutionOwnerId ?? '')).toBe(true)
        expect(task.blocker?.flaggedAt).toBeTruthy()
      } else {
        expect(task.blocker).toBeNull()
      }
    }
  })

  it('has at least two active blockers with distinct resolution owners', () => {
    const blocked = state.tasks.filter((task) => task.status === 'blocked')
    expect(blocked.length).toBeGreaterThanOrEqual(2)
    const resolvers = new Set(blocked.map((task) => task.blocker?.resolutionOwnerId))
    expect(resolvers.size).toBeGreaterThanOrEqual(2)
  })

  it('contains genuinely overdue and due-soon unfinished work', () => {
    const open = state.tasks.filter((task) => task.status !== 'done')
    expect(open.some((task) => isOverdue(task.dueDate, task.status, today))).toBe(true)
    expect(open.some((task) => task.dueDate >= today && task.dueDate <= addDaysISO(today, 7))).toBe(true)
  })

  it('spans every lifecycle column and all priorities', () => {
    const statuses = new Set(state.tasks.map((task) => task.status))
    expect(statuses).toEqual(new Set(['todo', 'in_progress', 'blocked', 'done']))
    const priorities = new Set(state.tasks.map((task) => task.priority))
    expect(priorities).toEqual(new Set(['low', 'medium', 'high']))
  })

  it('gives every event real work to show', () => {
    for (const event of state.events) {
      expect(state.tasks.some((task) => task.eventId === event.id)).toBe(true)
    }
  })
})

describe('notes and activity', () => {
  it('authors every note with a real member', () => {
    const memberIds = new Set(state.members.map((member) => member.id))
    for (const note of state.tasks.flatMap((task) => task.notes)) {
      expect(memberIds.has(note.authorId)).toBe(true)
      expect(note.body.trim().length).toBeGreaterThan(0)
      expect(note.createdAt).toBeTruthy()
    }
  })

  it('derives a non-empty audit trail with valid actors and event links', () => {
    const memberIds = new Set(state.members.map((member) => member.id))
    const eventIds = new Set(state.events.map((event) => event.id))
    expect(state.activity.length).toBeGreaterThan(0)
    for (const entry of state.activity) {
      expect(memberIds.has(entry.actorId)).toBe(true)
      expect(eventIds.has(entry.eventId)).toBe(true)
      expect(entry.message.length).toBeGreaterThan(0)
    }
  })

  it('records a blocker-flagged entry for every active blocker', () => {
    const blocked = state.tasks.filter((task) => task.status === 'blocked')
    for (const task of blocked) {
      expect(
        state.activity.some((entry) => entry.taskId === task.id && entry.kind === 'blocker_flagged'),
      ).toBe(true)
    }
  })

  it('sorts the audit trail newest-first', () => {
    const timestamps = state.activity.map((entry) => entry.createdAt)
    expect(timestamps).toEqual([...timestamps].sort((a, b) => b.localeCompare(a)))
  })
})

/** Whole-day distance from the fixed reference date to an ISO date. */
function daysFrom(iso: string): number {
  return Math.round(
    (new Date(`${iso}T00:00:00.000Z`).getTime() - new Date(`${today}T00:00:00.000Z`).getTime()) /
      86_400_000,
  )
}
