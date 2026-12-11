/**
 * Club Desk React context and public hook.
 *
 * Kept separate from the provider component so Vite's Fast Refresh only sees a
 * component module in `ClubDeskProvider.tsx` and hook consumers import a stable
 * module here.
 */
import { createContext, useContext } from 'react'
import type { ClubDeskState, ClubEvent, Member, Task, ThemePreference } from '../types'
import type { Permissions } from '../lib/permissions'
import type { EventInput, TaskInput } from '../lib/validation'

/** Standard result shape lets views show inline form errors instead of throwing. */
export type ActionResult<T = undefined> =
  | { ok: true; value: T }
  | { ok: false; error: string }

export interface ClubDeskContextValue {
  state: ClubDeskState
  currentMember: Member
  permissions: Permissions
  switchMember: (memberId: string) => void
  setTheme: (theme: ThemePreference) => void
  createEvent: (input: EventInput) => ActionResult<ClubEvent>
  updateEvent: (eventId: string, input: EventInput) => ActionResult<ClubEvent>
  createTask: (input: TaskInput) => ActionResult<Task>
  updateTask: (taskId: string, input: TaskInput) => ActionResult<Task>
  moveTask: (taskId: string, status: Task['status']) => ActionResult
  addNote: (taskId: string, body: string) => ActionResult
  deleteTask: (taskId: string) => ActionResult
  flagBlocker: (
    taskId: string,
    reason: string,
    resolutionOwnerId: string,
  ) => ActionResult<Task>
  resolveBlocker: (taskId: string) => ActionResult<Task>
  resetDemo: () => void
}

export const ClubDeskContext = createContext<ClubDeskContextValue | null>(null)

/** Access the workspace. Throws early if a component is rendered outside the provider. */
export function useClubDesk(): ClubDeskContextValue {
  const value = useContext(ClubDeskContext)
  if (!value) throw new Error('useClubDesk must be used inside <ClubDeskProvider>.')
  return value
}
