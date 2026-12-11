/**
 * Club Desk state provider.
 *
 * Responsibilities:
 * 1. Hydrate from localStorage (or seeded demo data on first run).
 * 2. Persist every successful mutation back to localStorage.
 * 3. Enforce the role permission matrix before dispatching reducer actions.
 * 4. Expose small, intention-revealing action methods to feature views.
 *
 * Views never mutate arrays directly; they call these actions and surface the
 * returned `ActionResult` in a toast or inline form error.
 */
import { useEffect, useReducer, type ReactNode } from 'react'
import type {
  ActivityKind,
  BlockerInfo,
  ClubDeskState,
  ClubEvent,
  Task,
  ThemePreference,
} from '../types'
import { STATE_VERSION } from '../types'
import { createSeedState } from '../data/seed'
import { createActivity } from '../lib/activity'
import { getPermissions } from '../lib/permissions'
import { loadState, saveState } from '../lib/storage'
import { cleanText, newId } from '../lib/utils'
import { validateEventInput, validateTaskInput, type EventInput, type TaskInput } from '../lib/validation'
import { clubDeskReducer } from './reducer'
import {
  ClubDeskContext,
  type ActionResult,
  type ClubDeskContextValue,
} from './clubDeskContext'

/** Loads a valid saved workspace, otherwise creates the realistic demo. */
function initializeState(): ClubDeskState {
  return loadState() ?? createSeedState()
}

/** Creates a task and its blocker from validated form input. */
function buildTask(input: TaskInput, existing: Task | null, now: string): Task {
  const blocker: BlockerInfo | null =
    input.status === 'blocked'
      ? {
          reason: input.blockerReason.trim(),
          resolutionOwnerId: input.blockerResolutionOwnerId,
          // Editing an already-blocked task keeps its original age; only a new
          // blocker starts the clock again.
          flaggedAt:
            existing?.status === 'blocked' && existing.blocker
              ? existing.blocker.flaggedAt
              : now,
        }
      : null

  return {
    id: existing?.id ?? newId('task'),
    eventId: input.eventId,
    title: cleanText(input.title),
    description: input.description.trim(),
    ownerId: input.ownerId,
    dueDate: input.dueDate,
    status: input.status,
    priority: input.priority,
    blocker,
    notes: existing?.notes ?? [],
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

/** Converts validated event form state into an entity while preserving its ID. */
function buildEvent(input: EventInput, existing: ClubEvent | null, now: string): ClubEvent {
  return {
    id: existing?.id ?? newId('event'),
    title: cleanText(input.title),
    description: input.description.trim(),
    category: input.category,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    venue: cleanText(input.venue),
    leadId: input.leadId,
    createdAt: existing?.createdAt ?? now,
  }
}

/** Chooses the most meaningful activity kind for a task edit. */
function activityKindForChange(previous: Task, next: Task): ActivityKind {
  if (previous.status !== 'blocked' && next.status === 'blocked') return 'blocker_flagged'
  if (previous.status === 'blocked' && next.status !== 'blocked') return 'blocker_resolved'
  if (previous.status !== next.status) return 'status_changed'
  return 'task_updated'
}

/** Provider component. Wrap the routed app exactly once. */
export function ClubDeskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(clubDeskReducer, undefined, initializeState)
  const currentMember = state.members.find((member) => member.id === state.currentMemberId) ?? state.members[0]
  const permissions = getPermissions(currentMember)

  // Persist after every state transition. `saveState` swallows quota errors so a
  // full/blocked localStorage can never take down the interface.
  useEffect(() => {
    saveState(state)
  }, [state])

  // Apply the persisted theme to the document and keep the mobile browser bar in
  // sync with the chosen surface.
  useEffect(() => {
    const isDark = state.theme === 'dark'
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.style.colorScheme = state.theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', isDark ? '#000000' : '#F5F5F7')
  }, [state.theme])

  /** Switches the active demo identity. Guarded by the reducer. */
  function switchMember(memberId: string) {
    dispatch({ type: 'switch_member', memberId })
  }

  function setTheme(theme: ThemePreference) {
    dispatch({ type: 'set_theme', theme })
  }

  function createEvent(input: EventInput): ActionResult<ClubEvent> {
    if (!permissions.canCreateEvents) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can create events.' }
    }
    const error = validateEventInput(input, state)
    if (error) return { ok: false, error }

    const now = new Date().toISOString()
    const event = buildEvent(input, null, now)
    dispatch({
      type: 'create_event',
      event,
      activity: createActivity({
        eventId: event.id,
        actorId: currentMember.id,
        kind: 'event_created',
        message: `created the event “${event.title}”`,
      }),
    })
    return { ok: true, value: event }
  }

  function updateEvent(eventId: string, input: EventInput): ActionResult<ClubEvent> {
    if (!permissions.canEditEvents) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can edit events.' }
    }
    const existing = state.events.find((event) => event.id === eventId)
    if (!existing) return { ok: false, error: 'This event no longer exists.' }
    const error = validateEventInput(input, state)
    if (error) return { ok: false, error }

    const event = buildEvent(input, existing, new Date().toISOString())
    dispatch({
      type: 'update_event',
      event,
      activity: createActivity({
        eventId: event.id,
        actorId: currentMember.id,
        kind: 'event_updated',
        message: `updated the event details for “${event.title}”`,
      }),
    })
    return { ok: true, value: event }
  }

  function createTask(input: TaskInput): ActionResult<Task> {
    if (!permissions.canCreateTasks) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can add tasks.' }
    }
    const error = validateTaskInput(input, state)
    if (error) return { ok: false, error }

    const task = buildTask(input, null, new Date().toISOString())
    dispatch({
      type: 'create_task',
      task,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: task.status === 'blocked' ? 'blocker_flagged' : 'task_created',
        message:
          task.status === 'blocked'
            ? `created “${task.title}” and flagged a blocker`
            : `created “${task.title}”`,
      }),
    })
    return { ok: true, value: task }
  }

  function updateTask(taskId: string, input: TaskInput): ActionResult<Task> {
    if (!permissions.canEditTasks) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can edit task details.' }
    }
    const existing = state.tasks.find((task) => task.id === taskId)
    if (!existing) return { ok: false, error: 'This task no longer exists.' }
    const error = validateTaskInput(input, state)
    if (error) return { ok: false, error }

    const task = buildTask(input, existing, new Date().toISOString())
    dispatch({
      type: 'update_task',
      task,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: activityKindForChange(existing, task),
        message:
          task.status === 'blocked' && existing.status !== 'blocked'
            ? `flagged a blocker on “${task.title}”`
            : existing.status === 'blocked' && task.status !== 'blocked'
              ? `resolved the blocker on “${task.title}”`
              : `updated “${task.title}”`,
      }),
    })
    return { ok: true, value: task }
  }

  /**
   * Quick status change used by Kanban drag/drop and status menus.
   * Moving into Blocked is deliberately routed through `flagBlocker` so a
   * reason and resolution owner are always captured.
   */
  function moveTask(taskId: string, status: Task['status']): ActionResult {
    const task = state.tasks.find((item) => item.id === taskId)
    if (!task) return { ok: false, error: 'This task no longer exists.' }
    if (!permissions.canMoveTask(task)) {
      return { ok: false, error: 'Members can update tasks assigned to them.' }
    }
    if (task.status === 'blocked' && status !== 'blocked' && !permissions.canResolveBlockers) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can resolve this blocker.' }
    }
    if (task.status === status) return { ok: true, value: undefined }
    if (status === 'blocked') {
      return {
        ok: false,
        error: 'Add a blocker note so the team knows what is stuck.',
      }
    }

    const now = new Date().toISOString()
    const next: Task = {
      ...task,
      status,
      blocker: null,
      updatedAt: now,
    }
    dispatch({
      type: 'update_task',
      task: next,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: task.status === 'blocked' ? 'blocker_resolved' : 'status_changed',
        message:
          task.status === 'blocked'
            ? `resolved the blocker on “${task.title}” and moved it to In Progress`
            : `moved “${task.title}” to ${status === 'done' ? 'Done' : status === 'in_progress' ? 'In Progress' : 'To Do'}`,
      }),
    })
    return { ok: true, value: undefined }
  }

  function addNote(taskId: string, body: string): ActionResult {
    const task = state.tasks.find((item) => item.id === taskId)
    if (!task) return { ok: false, error: 'This task no longer exists.' }
    if (!permissions.canAddNote(task)) {
      return { ok: false, error: 'Members can add notes to tasks assigned to them.' }
    }
    if (!body.trim()) return { ok: false, error: 'Write a short progress note first.' }
    if (body.trim().length > 1000) return { ok: false, error: 'Keep notes under 1,000 characters.' }

    const now = new Date().toISOString()
    const next: Task = {
      ...task,
      notes: [
        ...task.notes,
        { id: newId('note'), authorId: currentMember.id, body: body.trim(), createdAt: now },
      ],
      updatedAt: now,
    }
    dispatch({
      type: 'update_task',
      task: next,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: 'note_added',
        message: `added a progress note on “${task.title}”`,
      }),
    })
    return { ok: true, value: undefined }
  }

  function deleteTask(taskId: string): ActionResult {
    if (!permissions.canDeleteTasks) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can delete tasks.' }
    }
    const task = state.tasks.find((item) => item.id === taskId)
    if (!task) return { ok: false, error: 'This task no longer exists.' }
    dispatch({
      type: 'delete_task',
      taskId,
      activity: createActivity({
        eventId: task.eventId,
        actorId: currentMember.id,
        kind: 'task_updated',
        message: `deleted “${task.title}”`,
      }),
    })
    return { ok: true, value: undefined }
  }

  function flagBlocker(
    taskId: string,
    reason: string,
    resolutionOwnerId: string,
  ): ActionResult<Task> {
    const task = state.tasks.find((item) => item.id === taskId)
    if (!task) return { ok: false, error: 'This task no longer exists.' }
    if (!permissions.canFlagBlocker(task)) {
      return { ok: false, error: 'Members can flag blockers on tasks assigned to them.' }
    }
    if (!reason.trim()) return { ok: false, error: 'Explain what is stuck so the team can help.' }
    if (reason.trim().length > 400) return { ok: false, error: 'Keep the blocker note under 400 characters.' }
    if (!state.members.some((member) => member.id === resolutionOwnerId)) {
      return { ok: false, error: 'Choose who needs to resolve the blocker.' }
    }

    const now = new Date().toISOString()
    const next: Task = {
      ...task,
      status: 'blocked',
      blocker: {
        reason: reason.trim(),
        resolutionOwnerId,
        flaggedAt:
          task.status === 'blocked' && task.blocker ? task.blocker.flaggedAt : now,
      },
      updatedAt: now,
    }
    dispatch({
      type: 'update_task',
      task: next,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: 'blocker_flagged',
        message: `flagged a blocker on “${task.title}”`,
      }),
    })
    return { ok: true, value: next }
  }

  function resolveBlocker(taskId: string): ActionResult<Task> {
    if (!permissions.canResolveBlockers) {
      return { ok: false, error: 'Only a Secretary / Admin or Team Lead can resolve blockers.' }
    }
    const task = state.tasks.find((item) => item.id === taskId)
    if (!task) return { ok: false, error: 'This task no longer exists.' }
    if (task.status !== 'blocked' || !task.blocker) {
      return { ok: false, error: 'This task is no longer blocked.' }
    }

    const now = new Date().toISOString()
    const next: Task = {
      ...task,
      status: 'in_progress',
      blocker: null,
      updatedAt: now,
    }
    dispatch({
      type: 'update_task',
      task: next,
      activity: createActivity({
        eventId: task.eventId,
        taskId: task.id,
        actorId: currentMember.id,
        kind: 'blocker_resolved',
        message: `resolved the blocker on “${task.title}” — ${task.blocker.reason}`,
      }),
    })
    return { ok: true, value: next }
  }

  /** Rebuilds the realistic demo while preserving the viewer's theme and seat. */
  function resetDemo() {
    const next = createSeedState()
    dispatch({
      type: 'reset_demo',
      state: {
        ...next,
        version: STATE_VERSION,
        theme: state.theme,
        currentMemberId: state.members.some((member) => member.id === state.currentMemberId)
          ? state.currentMemberId
          : next.currentMemberId,
      },
    })
  }

  const value: ClubDeskContextValue = {
    state,
    currentMember,
    permissions,
    switchMember,
    setTheme,
    createEvent,
    updateEvent,
    createTask,
    updateTask,
    moveTask,
    addNote,
    deleteTask,
    flagBlocker,
    resolveBlocker,
    resetDemo,
  }

  return <ClubDeskContext.Provider value={value}>{children}</ClubDeskContext.Provider>
}
