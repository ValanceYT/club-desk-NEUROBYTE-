/**
 * Activity factory.
 *
 * Every mutation records a compact, human-readable audit entry. Keeping the
 * factory in one place yields consistent copy in the task drawer and makes the
 * reducer easy to test with deterministic IDs/timestamps.
 */
import type { ActivityEntry, ActivityKind } from '../types'
import { newId } from './utils'

export function createActivity(input: {
  eventId: string
  taskId?: string | null
  actorId: string
  kind: ActivityKind
  message: string
  createdAt?: string
}): ActivityEntry {
  return {
    id: newId('act'),
    eventId: input.eventId,
    taskId: input.taskId ?? null,
    actorId: input.actorId,
    kind: input.kind,
    message: input.message,
    createdAt: input.createdAt ?? new Date().toISOString(),
  }
}

/** Prepends and caps the activity log so localStorage cannot grow forever. */
export function appendActivity(existing: ActivityEntry[], entry: ActivityEntry): ActivityEntry[] {
  return [entry, ...existing].slice(0, 250)
}
