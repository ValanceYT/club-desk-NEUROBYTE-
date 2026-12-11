/**
 * Persistence adapter for Club Desk.
 *
 * The workspace is intentionally local-first: no account, server, or API key is
 * needed. `loadState` validates the shape of stored JSON and falls back to seed
 * data when the browser has no state, the schema changed, or storage is blocked
 * (for example in a private window with storage disabled).
 */
import type { ClubDeskState } from '../types'
import { STATE_VERSION } from '../types'

/** Optional override documented in `.env.example`; useful for isolated demos. */
export const STORAGE_KEY = import.meta.env.VITE_STORAGE_KEY || 'club-desk:v1'

/** A tiny subset of the Storage API so tests can pass an in-memory object. */
export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/** Returns localStorage when the browser allows it, otherwise null. */
export function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const probe = '__club_desk_probe__'
    window.localStorage.setItem(probe, probe)
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

/** Structural validation shared by hydration and tests. */
export function isValidState(value: unknown): value is ClubDeskState {
  if (!value || typeof value !== 'object') return false
  const state = value as Partial<ClubDeskState>
  if (state.version !== STATE_VERSION) return false
  if (!Array.isArray(state.members) || state.members.length === 0) return false
  if (!Array.isArray(state.events) || !Array.isArray(state.tasks) || !Array.isArray(state.activity)) {
    return false
  }
  if (typeof state.currentMemberId !== 'string') return false
  if (!state.members.some((member) => member.id === state.currentMemberId)) return false
  if (state.theme !== 'light' && state.theme !== 'dark') return false

  const eventIds = new Set(state.events.map((event) => event.id))
  const memberIds = new Set(state.members.map((member) => member.id))

  // Reject a payload whose relational data would crash selectors or drawers.
  return state.tasks.every(
    (task) =>
      eventIds.has(task.eventId) &&
      (task.ownerId === null || memberIds.has(task.ownerId)) &&
      (task.blocker === null ||
        (typeof task.blocker.reason === 'string' &&
          task.blocker.reason.trim().length > 0 &&
          memberIds.has(task.blocker.resolutionOwnerId))) &&
      (task.status === 'blocked' ? task.blocker !== null : task.blocker === null),
  )
}

/** Reads and validates the persisted workspace. Returns null on any failure. */
export function loadState(storage: StorageLike | null = getBrowserStorage()): ClubDeskState | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isValidState(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** Writes the workspace. Returns false instead of crashing on quota/security errors. */
export function saveState(
  state: ClubDeskState,
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

/** Clears only Club Desk's own key; other apps on the origin are untouched. */
export function clearState(storage: StorageLike | null = getBrowserStorage()): boolean {
  if (!storage) return false
  try {
    storage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
