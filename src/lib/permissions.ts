/**
 * Role-based permission matrix.
 *
 * The UI and the store actions both call these helpers. Centralising the rules
 * means a hidden button can never drift away from what the data layer allows.
 *
 * Manager (Secretary / Admin and Team Lead):
 *   create/edit events, create/edit/delete tasks, assign owners, resolve blockers.
 * Member:
 *   update tasks assigned to them, add progress notes, and flag blockers.
 */
import type { Member, Task } from '../types'

export interface Permissions {
  isManager: boolean
  canCreateEvents: boolean
  canEditEvents: boolean
  canCreateTasks: boolean
  canEditTasks: boolean
  canDeleteTasks: boolean
  canAssignOwners: boolean
  /** Leads may resolve blockers from the dashboard or the dedicated view. */
  canResolveBlockers: boolean
  /** Members may move/note their own tasks; managers may move any task. */
  canMoveTask: (task: Task) => boolean
  canAddNote: (task: Task) => boolean
  canFlagBlocker: (task: Task) => boolean
  canEditTask: (task: Task) => boolean
}

/** Builds a complete permission object for the active member. */
export function getPermissions(member: Member): Permissions {
  const isManager = member.role === 'admin' || member.role === 'lead'
  const ownsTask = (task: Task) => task.ownerId === member.id
  const canWorkOnTask = (task: Task) => isManager || ownsTask(task)

  return {
    isManager,
    canCreateEvents: isManager,
    canEditEvents: isManager,
    canCreateTasks: isManager,
    canEditTasks: isManager,
    canDeleteTasks: isManager,
    canAssignOwners: isManager,
    canResolveBlockers: isManager,
    canMoveTask: canWorkOnTask,
    canAddNote: canWorkOnTask,
    canFlagBlocker: canWorkOnTask,
    canEditTask: canWorkOnTask,
  }
}

/** Explains why a control is locked, used for non-jarring permission hints. */
export function permissionHint(member: Member, task?: Task): string {
  if (member.role === 'member' && task && task.ownerId !== member.id) {
    return 'Members can update tasks assigned to them. Ask a team lead for changes here.'
  }
  if (member.role === 'member') {
    return 'Members can update their own tasks, add progress notes, and flag blockers.'
  }
  return 'Secretaries and team leads can create events, assign tasks, and resolve blockers.'
}
