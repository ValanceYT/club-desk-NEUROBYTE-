/**
 * Member avatar.
 * Initials use calm tinted surfaces; the name is exposed via title/aria-label so
 * the avatar is never the only way to identify a person.
 */
import type { Member } from '../../types'
import { ROLE_TINT } from '../../types'
import { cn } from '../../lib/utils'

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
}

export function Avatar({
  member,
  size = 'md',
  className,
  ring = false,
}: {
  member: Member
  size?: keyof typeof sizeClasses
  className?: string
  ring?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-tight',
        ROLE_TINT[member.tint],
        sizeClasses[size],
        ring && 'ring-2 ring-surface',
        className,
      )}
      title={member.name}
      aria-label={member.name}
      role="img"
    >
      {member.initials}
    </span>
  )
}

export function AvatarStack({ members, max = 3 }: { members: Member[]; max?: number }) {
  const visible = members.slice(0, max)
  const remaining = members.length - visible.length
  return (
    <span className="flex items-center -space-x-2">
      {visible.map((member) => (
        <Avatar key={member.id} member={member} size="sm" ring />
      ))}
      {remaining > 0 ? (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-tertiary text-[10px] font-semibold text-muted ring-2 ring-surface">
          +{remaining}
        </span>
      ) : null}
    </span>
  )
}
