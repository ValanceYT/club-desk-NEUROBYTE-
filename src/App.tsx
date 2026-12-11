/**
 * Club Desk application routes.
 *
 * Provider order matters: workspace state must wrap the toast system (actions can
 * emit toasts), and the global task drawer sits inside both so any route can open
 * a task inspector. The shell renders once and pages swap through its Outlet.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { TaskDrawerHost } from './components/tasks/TaskDrawerHost'
import { ToastProvider } from './components/ui/ToastProvider'
import { BlockersView } from './features/blockers/BlockersView'
import { DashboardView } from './features/dashboard/DashboardView'
import { EventWorkspace } from './features/events/EventWorkspace'
import { EventsView } from './features/events/EventsView'
import { NotFoundView } from './features/misc/NotFoundView'
import { SettingsView } from './features/settings/SettingsView'
import { MyTasksView } from './features/tasks/MyTasksView'
import { ClubDeskProvider } from './store/ClubDeskProvider'

export function App() {
  return (
    <BrowserRouter>
      <ClubDeskProvider>
        <ToastProvider>
          <TaskDrawerHost>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<DashboardView />} />
                <Route path="events" element={<EventsView />} />
                <Route path="events/:eventId" element={<EventWorkspace />} />
                <Route path="tasks" element={<MyTasksView />} />
                <Route path="blockers" element={<BlockersView />} />
                <Route path="settings" element={<SettingsView />} />
                <Route path="*" element={<NotFoundView />} />
              </Route>
            </Routes>
          </TaskDrawerHost>
        </ToastProvider>
      </ClubDeskProvider>
    </BrowserRouter>
  )
}
