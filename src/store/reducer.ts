/**
 * Pure reducer for the Club Desk workspace.
 *
 * Keeping every mutation in a reducer gives us a single, testable state
 * transition surface. Store actions in `ClubDeskProvider` validate permissions
 * and shape the new entities before dispatching these simple actions.
 */
import type {
  ActivityEntry,
  ClubDeskState,
  ClubEvent,
  Task,
  ThemePreference,
} from '../types'
import { appendActivity } from '../lib/activity'

export type ClubDeskAction =
  | { type: 'switch_member'; memberId: string }
  | { type: 'set_theme'; theme: ThemePreference }
  | { type: 'create_event'; event: ClubEvent; activity: ActivityEntry }
  | { type: 'update_event'; event: ClubEvent; activity: ActivityEntry }
  | { type: 'create_task'; task: Task; activity: ActivityEntry }
  | { type: 'update_task'; task: Task; activity: ActivityEntry }
  | { type: 'delete_task'; taskId: string; activity: ActivityEntry }
  | { type: 'reset_demo'; state: ClubDeskState }

/** Applies one workspace mutation without side effects. */
export function clubDeskReducer(state: ClubDeskState, action: ClubDeskAction): ClubDeskState {
  switch (action.type) {
    case 'switch_member': {
      // Ignore an unknown member rather than poisoning the persisted actor.
      if (!state.members.some((member) => member.id === action.memberId)) return state
      return { ...state, currentMemberId: action.memberId }
    }

    case 'set_theme':
      return { ...state, theme: action.theme }

    case 'create_event':
      return {
        ...state,
        events: [...state.events, action.event],
        activity: appendActivity(state.activity, action.activity),
      }

    case 'update_event':
      return {
        ...state,
        events: state.events.map((event) => (event.id === action.event.id ? action.event : event)),
        activity: appendActivity(state.activity, action.activity),
      }

    case 'create_task':
      return {
        ...state,
        tasks: [...state.tasks, action.task],
        activity: appendActivity(state.activity, action.activity),
      }

    case 'update_task': {
      // A missing task means a stale UI or another tab deleted it; keep state safe.
      if (!state.tasks.some((task) => task.id === action.task.id)) return state
      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.task.id ? action.task : task)),
        activity: appendActivity(state.activity, action.activity),
      }
    }

    case 'delete_task':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.taskId),
        activity: appendActivity(state.activity, action.activity),
      }

    case 'reset_demo':
      return action.state

    default:
      return state
  }
}
