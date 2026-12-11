/**
 * Small, dependency-free helpers shared across Club Desk.
 * Kept separate so components stay focused on rendering.
 */

/** Joins conditional class names without pulling in a utility dependency. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Creates a unique, readable ID. Falls back gracefully in older browsers/tests. */
export function newId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** Trims user text and guarantees a single-space display where appropriate. */
export function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}
