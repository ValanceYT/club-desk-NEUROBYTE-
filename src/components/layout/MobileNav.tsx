/**
 * Mobile bottom navigation.
 * Four primary destinations stay one tap away during a club meeting. Settings
 * and the full event list live in the slide-over drawer.
 */
import { NavLink } from 'react-router-dom'
import { CalendarDays, LayoutDashboard, ListChecks, ShieldAlert } from 'lucide-react'
import { useClubDesk } from '../../store/clubDeskContext'
import { getActiveBlockers, getMyOpenTasks } from '../../lib/metrics'
import { cn } from '../../lib/utils'

export function MobileNav() {
  const { state, currentMember } = useClubDesk()
  const blockers = getActiveBlockers(state.tasks).length
  const myTasks = getMyOpenTasks(state.tasks, currentMember.id).length

  const items = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, count: 0 },
    { to: '/events', label: 'Events', icon: CalendarDays, end: false, count: 0 },
    { to: '/tasks', label: 'My Tasks', icon: ListChecks, end: false, count: myTasks },
    { to: '/blockers', label: 'Blockers', icon: ShieldAlert, end: false, count: blockers, danger: true },
  ]

  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-surface lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'relative flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 pb-1 pt-2 text-[10px] font-medium transition',
                isActive ? 'text-accent' : 'text-faint hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  <item.icon className="h-[19px] w-[19px]" aria-hidden="true" />
                  {item.count > 0 ? (
                    <span
                      className={cn(
                        'absolute -right-2 -top-1 inline-flex min-w-[15px] items-center justify-center rounded-full px-1 text-[8px] font-bold leading-[15px] text-white',
                        item.danger ? 'bg-danger' : 'bg-accent',
                      )}
                    >
                      {item.count}
                    </span>
                  ) : null}
                </span>
                <span className="truncate">{item.label}</span>
                {isActive ? (
                  <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent" aria-hidden="true" />
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
