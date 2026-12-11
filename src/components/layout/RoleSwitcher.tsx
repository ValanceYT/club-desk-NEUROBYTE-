/**
 * Role / member switcher.
 * This is the demo's authentication-free identity control. Switching members
 * changes the active role, permissions, My Tasks list, and role hints instantly.
 */
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Users } from 'lucide-react'
import { useClubDesk } from '../../store/clubDeskContext'
import { ROLE_META } from '../../types'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { useToast } from '../ui/toastContext'

export function RoleSwitcher() {
  const { state, currentMember, switchMember } = useClubDesk()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Close on outside click and Escape, matching the platform's popover behaviour.
  useEffect(() => {
    if (!open) return
    function handlePointer(event: MouseEvent | TouchEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('touchstart', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('touchstart', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  function choose(memberId: string) {
    const member = state.members.find((item) => item.id === memberId)
    setOpen(false)
    if (!member || member.id === currentMember.id) return
    switchMember(member.id)
    toast({
      title: `Viewing as ${member.name}`,
      description: `${ROLE_META[member.role].label} · permissions updated`,
      tone: 'info',
    })
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Switch role. Currently ${currentMember.name}, ${ROLE_META[currentMember.role].label}`}
        className="flex h-10 items-center gap-2 rounded-xl border border-hairline bg-surface px-2 text-left shadow-card transition duration-150 ease-apple hover:bg-surface-tertiary active:scale-[0.985] sm:min-w-[190px] sm:px-2.5"
      >
        <Avatar member={currentMember} size="sm" />
        <span className="hidden min-w-0 flex-1 sm:block">
          <span className="block truncate text-[13px] font-semibold leading-4 text-ink">
            {currentMember.name}
          </span>
          <span className="block truncate text-[11px] leading-4 text-muted">
            {ROLE_META[currentMember.role].label}
          </span>
        </span>
        <ChevronDown
          className={cn('hidden h-3.5 w-3.5 shrink-0 text-faint transition sm:block', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Switch demo account"
          className="absolute right-0 z-50 mt-2 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-hairline bg-surface p-2 shadow-popover animate-fade-up"
        >
          <div className="flex items-start gap-2.5 px-2.5 py-2">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-strong">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink">View as a club member</p>
              <p className="text-[11px] leading-4 text-muted">
                Permissions and My Tasks update instantly.
              </p>
            </div>
          </div>
          <div className="my-1.5 h-px bg-hairline" />
          <div className="max-h-[320px] overflow-y-auto">
            {state.members.map((member) => {
              const active = member.id === currentMember.id
              return (
                <button
                  key={member.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => choose(member.id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-surface-tertiary',
                    active && 'bg-surface-tertiary',
                  )}
                >
                  <Avatar member={member} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{member.name}</span>
                    <span className="block truncate text-[11px] text-muted">
                      {member.title} · {ROLE_META[member.role].shortLabel}
                    </span>
                  </span>
                  {active ? <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> : null}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
