/**
 * Global task drawer host.
 * Mounts one TaskDrawer above every route so any list or panel can open the same
 * inspector by task ID.
 */
import { useMemo, useState, type ReactNode } from 'react'
import { TaskDrawer } from './TaskDrawer'
import { TaskDrawerContext } from './taskDrawerContext'

export function TaskDrawerHost({ children }: { children: ReactNode }) {
  const [taskId, setTaskId] = useState<string | null>(null)
  const value = useMemo(
    () => ({
      openTask: (id: string) => setTaskId(id),
      closeTask: () => setTaskId(null),
    }),
    [],
  )

  return (
    <TaskDrawerContext.Provider value={value}>
      {children}
      {/* Keyed by task so note/edit state starts clean for every inspection. */}
      {taskId ? <TaskDrawer key={taskId} taskId={taskId} onClose={() => setTaskId(null)} /> : null}
    </TaskDrawerContext.Provider>
  )
}
