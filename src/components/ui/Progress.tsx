/**
 * Readiness progress bar and label.
 * The bar is purely visual; a text label and percentage are always rendered for
 * screen readers and for anyone who cannot rely on color.
 */
import type { ReadinessTone } from '../../lib/metrics'
import { cn } from '../../lib/utils'

const toneClasses: Record<ReadinessTone, { bar: string; text: string; soft: string }> = {
  success: { bar: 'bg-success', text: 'text-success-strong', soft: 'bg-success-soft' },
  warning: { bar: 'bg-warning', text: 'text-warning-strong', soft: 'bg-warning-soft' },
  danger: { bar: 'bg-danger', text: 'text-danger-strong', soft: 'bg-danger-soft' },
  accent: { bar: 'bg-accent', text: 'text-accent-strong', soft: 'bg-accent-soft' },
  neutral: { bar: 'bg-faint', text: 'text-muted', soft: 'bg-surface-tertiary' },
}

export function ProgressBar({
  value,
  tone = 'accent',
  className,
  label,
}: {
  value: number
  tone?: ReadinessTone
  className?: string
  label?: string
}) {
  const safeValue = Math.min(100, Math.max(0, value))
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-tertiary', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
      aria-label={label ?? 'Event readiness'}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-apple', toneClasses[tone].bar)}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  )
}

/** Compact readiness chip used next to event titles. */
export function ReadinessBadge({
  label,
  tone,
  className,
}: {
  label: string
  tone: ReadinessTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        toneClasses[tone].soft,
        toneClasses[tone].text,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', toneClasses[tone].bar)} aria-hidden="true" />
      {label}
    </span>
  )
}
