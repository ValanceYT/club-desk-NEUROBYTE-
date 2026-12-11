/**
 * Domain types for Club Desk.
 *
 * This file is the single source of truth for the workspace model shared by the
 * seeded demo, the reducer, persistence, selectors, and every view. Keeping the
 * model here prevents UI components from inventing parallel shapes or magic
 * status strings.
 */

/** Workspace roles. The demo switcher maps every person to one of these roles. */
export type Role = 'admin' | 'lead' | 'member'

/** Task lifecycle used by the Kanban board, list view, and filters. */
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done'

/** Priority is intentionally a small three-step scale; it should guide, not shout. */
export type Priority = 'low' | 'medium' | 'high'

/** A small, disciplined set of event categories used for tags and calendar dots. */
export type EventCategory = 'flagship' | 'workshop' | 'community' | 'social'

/** Theme is persisted with the workspace so the app reopens as the user left it. */
export type ThemePreference = 'light' | 'dark'

/** Layouts available in the Events hub. */
export type EventsViewMode = 'list' | 'grid' | 'calendar' | 'timeline'

/** Event and task list filters keep past and future work easy to separate. */
export type EventTimeFilter = 'upcoming' | 'past' | 'all'

/** A club member and the account used by the demo role switcher. */
export interface Member {
  id: string
  name: string
  /** Two-letter initials used by avatars. */
  initials: string
  role: Role
  /** Functional responsibility shown on team/profile surfaces. */
  title: string
  email: string
  /** Named avatar tint keeps the neutral palette calm while aiding scanning. */
  tint: 'blue' | 'green' | 'orange' | 'pink' | 'teal' | 'graphite'
}

/** A club event; tasks always point back to one event. */
export interface ClubEvent {
  id: string
  title: string
  description: string
  category: EventCategory
  /** Date-only ISO string (YYYY-MM-DD) interpreted in the organiser's locale. */
  date: string
  startTime: string
  endTime: string
  venue: string
  leadId: string
  createdAt: string
}

/**
 * Blocker context lives on the task itself.
 * `resolutionOwnerId` is the club member accountable for unblocking the work;
 * external parties (Dean's Office, sponsor, etc.) are named in `reason`.
 */
export interface BlockerInfo {
  reason: string
  resolutionOwnerId: string
  /** ISO timestamp used to show how long a task has been stuck. */
  flaggedAt: string
}

/** A dated progress note written by a task owner or a lead. */
export interface TaskNote {
  id: string
  authorId: string
  body: string
  createdAt: string
}

/** The unit of work on an event's Kanban board. */
export interface Task {
  id: string
  eventId: string
  title: string
  description: string
  ownerId: string | null
  /** Date-only ISO due date (YYYY-MM-DD). */
  dueDate: string
  status: TaskStatus
  priority: Priority
  /** Present if and only if status is `blocked`. */
  blocker: BlockerInfo | null
  notes: TaskNote[]
  createdAt: string
  updatedAt: string
}

/** Activity is an append-only audit trail shown inside the task drawer. */
export type ActivityKind =
  | 'task_created'
  | 'task_updated'
  | 'status_changed'
  | 'blocker_flagged'
  | 'blocker_resolved'
  | 'note_added'
  | 'event_created'
  | 'event_updated'

export interface ActivityEntry {
  id: string
  eventId: string
  taskId: string | null
  actorId: string
  kind: ActivityKind
  message: string
  createdAt: string
}

/** Everything persisted under one localStorage key. */
export interface ClubDeskState {
  version: number
  currentMemberId: string
  members: Member[]
  events: ClubEvent[]
  tasks: Task[]
  activity: ActivityEntry[]
  theme: ThemePreference
  seededAt: string
}

/* -------------------------------------------------------------------------- */
/* Display metadata                                                            */
/* -------------------------------------------------------------------------- */

export const ROLE_META: Record<Role, { label: string; shortLabel: string }> = {
  admin: { label: 'Secretary / Admin', shortLabel: 'Secretary' },
  lead: { label: 'Team Lead', shortLabel: 'Team Lead' },
  member: { label: 'Member', shortLabel: 'Member' },
}

export const TASK_STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'blocked', 'done']

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; shortLabel: string; description: string }
> = {
  todo: { label: 'To Do', shortLabel: 'To Do', description: 'Ready to be picked up' },
  in_progress: {
    label: 'In Progress',
    shortLabel: 'In Progress',
    description: 'Someone is actively working on it',
  },
  blocked: {
    label: 'Blocked',
    shortLabel: 'Blocked',
    description: 'Waiting on a decision, person, or asset',
  },
  done: { label: 'Done', shortLabel: 'Done', description: 'Completed and signed off' },
}

export const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low']

export const PRIORITY_META: Record<Priority, { label: string }> = {
  high: { label: 'High' },
  medium: { label: 'Medium' },
  low: { label: 'Low' },
}

export const EVENT_CATEGORY_META: Record<
  EventCategory,
  { label: string; dotClass: string; softClass: string; textClass: string }
> = {
  flagship: {
    label: 'Flagship',
    dotClass: 'bg-accent',
    softClass: 'bg-accent-soft',
    textClass: 'text-accent-strong',
  },
  workshop: {
    label: 'Workshop',
    dotClass: 'bg-warning',
    softClass: 'bg-warning-soft',
    textClass: 'text-warning-strong',
  },
  community: {
    label: 'Community',
    dotClass: 'bg-success',
    softClass: 'bg-success-soft',
    textClass: 'text-success-strong',
  },
  social: {
    label: 'Social',
    dotClass: 'bg-[#C86DD7]',
    softClass: 'bg-[#F8ECFA] dark:bg-[#3A1F40]',
    textClass: 'text-[#9A3AAA] dark:text-[#DE9BE8]',
  },
}

export const ROLE_TINT: Record<Member['tint'], string> = {
  blue: 'bg-[#E7F0FC] text-[#0A5CB8] dark:bg-[#0F2A47] dark:text-[#8FC4FF]',
  green: 'bg-[#E8F7EE] text-[#1C7C43] dark:bg-[#12301F] dark:text-[#8FE0AE]',
  orange: 'bg-[#FFF2E0] text-[#A65A00] dark:bg-[#3A2912] dark:text-[#FFC879]',
  pink: 'bg-[#FDECF2] text-[#A32B5D] dark:bg-[#3B1B28] dark:text-[#FFA9C7]',
  teal: 'bg-[#E5F6F5] text-[#10746E] dark:bg-[#0E2F2D] dark:text-[#87DED8]',
  graphite: 'bg-[#EDEDF0] text-[#55555A] dark:bg-[#2C2C2E] dark:text-[#C7C7CC]',
}

/** The current schema version. A mismatch safely reseeds instead of crashing. */
export const STATE_VERSION = 1
