/**
 * Club Desk brand mark.
 * A small custom calendar/desk glyph in Apple blue; deliberately not an emoji
 * and not a luminous AI-style gradient.
 */
import { cn } from '../../lib/utils'

export function BrandMark({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[10px] bg-accent text-white shadow-[0_1px_2px_rgba(0,80,180,0.24),inset_0_1px_0_rgba(255,255,255,0.22)]',
        size === 'sm' ? 'h-7 w-7' : 'h-9 w-9',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'}>
        <rect x="4.25" y="5.25" width="15.5" height="14.5" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M4.5 9.5h15" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8.5 13h4.2M8.5 16h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="16.4" cy="13" r="1.15" fill="currentColor" />
      </svg>
    </span>
  )
}

/** Brand lockup used by the sidebar, login-free mobile header, and print. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark size={compact ? 'sm' : 'md'} />
      <span className={cn('truncate font-semibold tracking-[-0.03em]', compact ? 'text-[15px]' : 'text-[17px]')}>
        Club Desk
      </span>
    </span>
  )
}
