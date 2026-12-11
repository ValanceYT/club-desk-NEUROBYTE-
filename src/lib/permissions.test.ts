/**
 * Permission matrix tests.
 * The UI and store share these helpers, so this file is the executable spec for
 * what each demo role may do.
 */
import { describe, expect, it } from 'vitest'
import type { Member, Task } from '../types'
import { getPermissions, permissionHint } from './permissions'

function member(role: Member['role'], id = 'person'): Member {
  return {
    id,
    name: 'Test Person',
    initials: 'TP',
    role,
    title: 'Tester',
    email: 'test@campuscircle.club',
    tint: 'blue',
  }
}

function task(ownerId: string | null, status: Task['status'] = 'todo'): Task {
  return {
    id: 'task-1',
    eventId: 'event-1',
    title: 'Task',
    description: '',
    ownerId,
    dueDate: '2026-12-20',
    status,
    priority: 'medium',
    blocker: null,
    notes: [],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  }
}

describe('manager roles', () => {
  it('gives admins and leads structural permissions', () => {
    for (const role of ['admin', 'lead'] as const) {
      const permissions = getPermissions(member(role, 'manager'))
      expect(permissions.isManager).toBe(true)
      expect(permissions.canCreateEvents).toBe(true)
      expect(permissions.canEditEvents).toBe(true)
      expect(permissions.canCreateTasks).toBe(true)
      expect(permissions.canEditTasks).toBe(true)
      expect(permissions.canDeleteTasks).toBe(true)
      expect(permissions.canAssignOwners).toBe(true)
      expect(permissions.canResolveBlockers).toBe(true)
      expect(permissions.canMoveTask(task('someone-else'))).toBe(true)
      expect(permissions.canAddNote(task(null))).toBe(true)
    }
  })
})

describe('member role', () => {
  it('cannot create, delete, assign, or resolve', () => {
    const permissions = getPermissions(member('member', 'member-1'))
    expect(permissions.isManager).toBe(false)
    expect(permissions.canCreateEvents).toBe(false)
    expect(permissions.canEditEvents).toBe(false)
    expect(permissions.canCreateTasks).toBe(false)
    expect(permissions.canEditTasks).toBe(false)
    expect(permissions.canDeleteTasks).toBe(false)
    expect(permissions.canAssignOwners).toBe(false)
    expect(permissions.canResolveBlockers).toBe(false)
  })

  it('can move, note, and flag only their own tasks', () => {
    const permissions = getPermissions(member('member', 'member-1'))
    const own = task('member-1')
    const other = task('someone-else')
    expect(permissions.canMoveTask(own)).toBe(true)
    expect(permissions.canAddNote(own)).toBe(true)
    expect(permissions.canFlagBlocker(own)).toBe(true)
    expect(permissions.canMoveTask(other)).toBe(false)
    expect(permissions.canAddNote(other)).toBe(false)
    expect(permissions.canFlagBlocker(other)).toBe(false)
  })
})

describe('permissionHint', () => {
  it('explains the ownership rule for members', () => {
    expect(permissionHint(member('member', 'member-1'), task('someone-else'))).toContain('assigned to them')
    expect(permissionHint(member('member', 'member-1'))).toContain('their own tasks')
  })

  it('describes manager capabilities when relevant', () => {
    expect(permissionHint(member('admin'))).toContain('resolve blockers')
  })
})
