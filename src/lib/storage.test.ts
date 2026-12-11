/**
 * Persistence tests.
 * Storage must be forgiving: a corrupt or legacy payload should reseed, not take
 * the app down. These tests use an in-memory Storage implementation.
 */
import { describe, expect, it } from 'vitest'
import type { ClubDeskState } from '../types'
import { createSeedState } from '../data/seed'
import { clearState, isValidState, loadState, saveState, STORAGE_KEY, type StorageLike } from './storage'

interface MemoryStorage extends StorageLike {
  values: Map<string, string>
}

function memoryStorage(): MemoryStorage {
  const values = new Map<string, string>()
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
    removeItem: (key) => {
      values.delete(key)
    },
  }
}

function seedState(): ClubDeskState {
  return createSeedState(new Date(2026, 11, 11, 12, 0, 0))
}

describe('isValidState', () => {
  it('accepts seeded state', () => {
    expect(isValidState(seedState())).toBe(true)
  })

  it('rejects wrong versions and missing current members', () => {
    const badVersion = { ...seedState(), version: 99 }
    expect(isValidState(badVersion)).toBe(false)
    expect(isValidState({ ...seedState(), currentMemberId: 'ghost' })).toBe(false)
    expect(isValidState({ ...seedState(), theme: 'sepia' })).toBe(false)
    expect(isValidState(null)).toBe(false)
  })

  it('rejects broken relational data before it can reach a selector', () => {
    const state = seedState()
    const withMissingEvent = structuredClone(state)
    withMissingEvent.tasks[0] = { ...withMissingEvent.tasks[0], eventId: 'missing-event' }
    expect(isValidState(withMissingEvent)).toBe(false)

    const withInvalidOwner = structuredClone(state)
    withInvalidOwner.tasks[0] = { ...withInvalidOwner.tasks[0], ownerId: 'nobody' }
    expect(isValidState(withInvalidOwner)).toBe(false)

    const blockedWithoutBlocker = structuredClone(state)
    blockedWithoutBlocker.tasks[0] = { ...blockedWithoutBlocker.tasks[0], status: 'blocked', blocker: null }
    expect(isValidState(blockedWithoutBlocker)).toBe(false)
  })
})

describe('loadState and saveState', () => {
  it('round-trips a valid workspace', () => {
    const storage = memoryStorage()
    const state = seedState()
    expect(saveState(state, storage)).toBe(true)
    expect(loadState(storage)).toEqual(state)
  })

  it('returns null for empty, malformed, and invalid payloads', () => {
    const storage = memoryStorage()
    expect(loadState(storage)).toBeNull()

    storage.setItem(STORAGE_KEY, '{not json')
    expect(loadState(storage)).toBeNull()

    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 0 }))
    expect(loadState(storage)).toBeNull()
  })

  it('fails safely when storage is blocked or full', () => {
    const blocked: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      },
    }
    expect(saveState(seedState(), blocked)).toBe(false)
    expect(loadState(blocked)).toBeNull()
    expect(clearState(blocked)).toBe(false)
  })
})

describe('clearState', () => {
  it('removes only the Club Desk key', () => {
    const storage = memoryStorage()
    saveState(seedState(), storage)
    storage.setItem('another-app', 'keep me')
    expect(clearState(storage)).toBe(true)
    expect(loadState(storage)).toBeNull()
    expect(storage.values.get('another-app')).toBe('keep me')
  })
})
