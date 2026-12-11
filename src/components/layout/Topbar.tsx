/**
 * Top bar.
 * Desktop shows a quiet workspace breadcrumb and today's date; mobile keeps only
 * the menu trigger, page title, theme control, and role switcher.
 */
import { useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { formatDate } from '../../lib/date'
import { todayISO } from '../../lib/date'
import { Button } from '../ui/Button'
import { RoleSwitcher } from './RoleSwitcher'
import { ThemeToggle } from './ThemeToggle'

const pageNames: Record<string, string> = {
  '/': 'Dashboard',
  '/events': 'Events',
  '/tasks': 'My Tasks',
  '/blockers': 'Blockers',
  '/settings': 'Settings',
}

function currentPage(pathname: string): string {
  if (pathname.startsWith('/events/')) return 'Event workspace'
  return pageNames[pathname] ?? 'Club Desk'
}

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { pathname } = useLocation()
  const page = currentPage(pathname)

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas">
      <div className="flex h-[60px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
          >
            <Menu className="h-[18px] w-[18px]" />
          </Button>
          <div className="hidden items-center gap-2 text-[13px] md:flex">
            <span className="font-medium text-faint">Campus Circle</span>
            <span className="text-faint/60" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-ink">{page}</span>
          </div>
          <span className="truncate text-[15px] font-semibold text-ink md:hidden">{page}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="tnum mr-2 hidden text-[12px] text-muted xl:block">{formatDate(todayISO())}</span>
          <ThemeToggle />
          <RoleSwitcher />
        </div>
      </div>
    </header>
  )
}
