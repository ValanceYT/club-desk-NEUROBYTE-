/**
 * Sidebar navigation.
 * Desktop renders this as a fixed rail; mobile reuses the same content inside a
 * slide-over drawer. Event shortcuts make it possible to jump into a workspace
 * from anywhere.
 */
import { NavLink, Link } from 'react-router-dom'
import {
  CalendarDays,
  ChevronRight,
  LayoutDashboard,
  ListChecks,
  Settings,
  ShieldAlert,
} from 'lucide-react'
import { useClubDesk } from '../../store/clubDeskContext'
import { getActiveBlockers, getMyOpenTasks, getUpcomingEvents } from '../../lib/metrics'
import { formatShortDate } from '../../lib/date'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { CountBadge } from '../ui/Badge'
import { Brand } from '../ui/Brand'
import { ROLE_META } from '../../types'

interface SidebarContentProps {
  onNavigate?: () => void
  className?: string
}

export function SidebarContent({ onNavigate, className }: SidebarContentProps) {
  const { state, currentMember } = useClubDesk()
  const blockers = getActiveBlockers(state.tasks)
  const myOpenTasks = getMyOpenTasks(state.tasks, currentMember.id)
  const upcoming = getUpcomingEvents(state.events).slice(0, 4)

  const navigation = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, count: 0 },
    { to: '/events', label: 'Events', icon: CalendarDays, end: false, count: 0 },
    { to: '/tasks', label: 'My Tasks', icon: ListChecks, end: false, count: myOpenTasks.length },
    {
      to: '/blockers',
      label: 'Blockers',
      icon: ShieldAlert,
      end: false,
      count: blockers.length,
      danger: true,
    },
  ]

  return (
    <div className={cn('flex h-full min-h-0 flex-col', className)}>
      <div className="px-4 pt-5">
        <Link to="/" onClick={onNavigate} className="inline-flex rounded-lg" aria-label="Club Desk home">
          <Brand />
        </Link>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-hairline bg-surface px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-ink">Campus Circle</p>
            <p className="tnum text-[11px] text-muted">
              {state.members.length} members · {state.events.length} events
            </p>
          </div>
        </div>
      </div>

      <nav className="mt-5 px-2.5" aria-label="Main navigation">
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-faint">
          Workspace
        </p>
        <div className="space-y-0.5">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition duration-150 ease-apple',
                  isActive
                    ? 'bg-accent-soft text-accent-strong'
                    : 'text-muted hover:bg-surface-tertiary hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('h-[17px] w-[17px] shrink-0', isActive ? 'text-accent' : 'text-faint')}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.count > 0 ? (
                    <CountBadge count={item.count} tone={item.danger ? 'danger' : 'neutral'} />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="mt-6 min-h-0 flex-1 px-2.5">
        <div className="flex items-center justify-between px-2.5 pb-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-faint">Upcoming</p>
          <Link
            to="/events"
            onClick={onNavigate}
            className="rounded px-1 text-[11px] font-medium text-muted transition hover:text-accent-strong"
          >
            View all
          </Link>
        </div>
        <div className="space-y-0.5 overflow-y-auto pb-3">
          {upcoming.length > 0 ? (
            upcoming.map((event) => (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                onClick={onNavigate}
                className="group flex items-start gap-2 rounded-lg px-2.5 py-2 transition hover:bg-surface-tertiary"
              >
                <span
                  className={cn(
                    'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                    event.category === 'workshop'
                      ? 'bg-warning'
                      : event.category === 'community'
                        ? 'bg-success'
                        : 'bg-accent',
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[12px] font-medium leading-[1.35] text-ink">
                    {event.title}
                  </span>
                  <span className="tnum mt-0.5 block text-[10px] text-faint">
                    {formatShortDate(event.date)}
                  </span>
                </span>
                <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-transparent transition group-hover:text-faint" />
              </Link>
            ))
          ) : (
            <p className="px-2.5 py-2 text-[11px] text-faint">No upcoming events.</p>
          )}
        </div>
      </div>

      <div className="border-t border-hairline p-2.5">
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition',
              isActive ? 'bg-accent-soft text-accent-strong' : 'text-muted hover:bg-surface-tertiary hover:text-ink',
            )
          }
        >
          <Settings className="h-[17px] w-[17px] text-faint" aria-hidden="true" />
          Settings
        </NavLink>
        <Link
          to="/settings"
          onClick={onNavigate}
          className="mt-1 flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-surface-tertiary"
        >
          <Avatar member={currentMember} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-semibold text-ink">{currentMember.name}</span>
            <span className="block truncate text-[10px] text-muted">
              {ROLE_META[currentMember.role].label}
            </span>
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-faint" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

/** Fixed desktop sidebar. Hidden below the `lg` breakpoint. */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-hairline bg-surface-secondary lg:block">
      <SidebarContent />
    </aside>
  )
}
