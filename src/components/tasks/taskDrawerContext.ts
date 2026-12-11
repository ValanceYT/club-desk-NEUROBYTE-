/**
 * Task drawer context.
 * Any surface (dashboard, blockers, event board, my tasks) can open the same
 * inspector without duplicating drawer state or prop drilling.
 */
import { createContext, useContext } from 'react'

export interface TaskDrawerContextValue {
  openTask: (taskId: string) => void
  closeTask: () => void
}

export const TaskDrawerContext = createContext<TaskDrawerContextValue | null>(null)

export function useTaskDrawer(): TaskDrawerContextValue {
  const value = useContext(TaskDrawerContext)
  if (!value) throw new Error('useTaskDrawer must be used inside <TaskDrawerHost>.')
  return value
}
