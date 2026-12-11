/**
 * Derived metrics for Club Desk.
 *
 * Views never calculate readiness inline. They consume these pure selectors so
 * the dashboard, event cards, workspace header, and tests all agree on what
 * "complete", "overdue", and "blocked" mean.
 */
import type { ClubEvent, Task } from '../types'
import { isOverdue, todayISO } from './date'

export type ReadinessTone = 'success' | 'warning' | 'danger' | 'neutral' | 'accent'

export interface EventMetrics {
  total: number
  done: number
  inProgress: number
  todo: number
  blocked: number
  overdue: number
  /** 0–100, rounded. Empty events report 0 rather than NaN. */
  completedPct: number
}

export interface EventReadiness {
  label: 'Ready' | 'On track' | 'In planning' | 'At risk' | 'Blocked' | 'No tasks'
  tone: ReadinessTone
}

export interface EventSummary {
  event: ClubEvent
  metrics: EventMetrics
  readiness: EventReadiness
}

export interface GlobalMetrics {
  upcomingEvents: number
  totalTasks: number
  doneTasks: number
  completedPct: number
  overdueTasks: number
  activeBlockers: number
  myOpenTasks: number
}

/** Calculates the live summary card numbers for one event. */
export function calculateEventMetrics(
  tasks: Task[],
  eventId: string,
  today = todayISO(),
): EventMetrics {
  const eventTasks = tasks.filter((task) => task.eventId === eventId)
  const total = eventTasks.length
  const done = eventTasks.filter((task) => task.status === 'done').length
  const inProgress = eventTasks.filter((task) => task.status === 'in_progress').length
  const todo = eventTasks.filter((task) => task.status === 'todo').length
  const blocked = eventTasks.filter((task) => task.status === 'blocked').length
  const overdue = eventTasks.filter((task) => isOverdue(task.dueDate, task.status, today)).length

  return {
    total,
    done,
    inProgress,
    todo,
    blocked,
    overdue,
    completedPct: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

/**
 * Readiness is deliberately stricter than a completion percentage:
 * blockers win, then overdue work, then completion. This stops an event from
 * looking "Ready" while a critical piece of work is visibly stuck.
 */
export function getEventReadiness(metrics: EventMetrics): EventReadiness {
  if (metrics.total === 0) return { label: 'No tasks', tone: 'neutral' }
  if (metrics.blocked > 0) return { label: 'Blocked', tone: 'danger' }
  if (metrics.overdue > 0) return { label: 'At risk', tone: 'warning' }
  if (metrics.done === metrics.total) return { label: 'Ready', tone: 'success' }
  if (metrics.completedPct >= 60) return { label: 'On track', tone: 'success' }
  return { label: 'In planning', tone: 'accent' }
}

/** Builds the card model used by Dashboard and Events. */
export function summarizeEvent(event: ClubEvent, tasks: Task[], today = todayISO()): EventSummary {
  const metrics = calculateEventMetrics(tasks, event.id, today)
  return { event, metrics, readiness: getEventReadiness(metrics) }
}

/** All event summaries sorted chronologically. */
export function summarizeEvents(events: ClubEvent[], tasks: Task[], today = todayISO()): EventSummary[] {
  return [...events]
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))
    .map((event) => summarizeEvent(event, tasks, today))
}

/** Upcoming means the event date is today or later. */
export function getUpcomingEvents(events: ClubEvent[], today = todayISO()): ClubEvent[] {
  return events
    .filter((event) => event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))
}

/** Past events are returned newest-first so the archive feels useful. */
export function getPastEvents(events: ClubEvent[], today = todayISO()): ClubEvent[] {
  return events
    .filter((event) => event.date < today)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

/** Active blockers are always ordered oldest-first: the stuck work needing help. */
export function getActiveBlockers(tasks: Task[]): Task[] {
  return tasks
    .filter((task) => task.status === 'blocked' && task.blocker)
    .sort((a, b) => {
      const flaggedA = a.blocker?.flaggedAt ?? a.updatedAt
      const flaggedB = b.blocker?.flaggedAt ?? b.updatedAt
      return flaggedA.localeCompare(flaggedB)
    })
}

/** A member's unfinished tasks across every event, soonest due first. */
export function getMyOpenTasks(tasks: Task[], memberId: string, today = todayISO()): Task[] {
  void today // Kept in the signature so callers can pass a fixed clock in tests.
  return tasks
    .filter((task) => task.ownerId === memberId && task.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title))
}

/** A member's tasks in any state, used by the My Tasks archive filter. */
export function getMyTasks(tasks: Task[], memberId: string): Task[] {
  return tasks
    .filter((task) => task.ownerId === memberId)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title))
}

/** Dashboard-level numbers, recalculated on every state change. */
export function calculateGlobalMetrics(
  events: ClubEvent[],
  tasks: Task[],
  memberId: string,
  today = todayISO(),
): GlobalMetrics {
  const totalTasks = tasks.length
  const doneTasks = tasks.filter((task) => task.status === 'done').length
  return {
    upcomingEvents: getUpcomingEvents(events, today).length,
    totalTasks,
    doneTasks,
    completedPct: totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100),
    overdueTasks: tasks.filter((task) => isOverdue(task.dueDate, task.status, today)).length,
    activeBlockers: tasks.filter((task) => task.status === 'blocked').length,
    myOpenTasks: getMyOpenTasks(tasks, memberId, today).length,
  }
}

/** Tasks due within the next seven days (or overdue), useful for "My focus". */
export function getTasksNeedingAttention(tasks: Task[], memberId: string, today = todayISO()): Task[] {
  return getMyOpenTasks(tasks, memberId, today).filter((task) => {
    const dueSoon = task.dueDate <= today || task.dueDate <= addDays(today, 7)
    return dueSoon || task.status === 'blocked'
  })
}

/** Local helper to avoid importing the whole date module for one addition. */
function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
