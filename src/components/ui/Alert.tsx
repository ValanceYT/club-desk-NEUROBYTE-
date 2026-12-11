/**
 * Inline alert used for form errors and permission guidance.
 * Red is reserved for errors/blockers; blue is used for neutral guidance.
 */
import type { ReactNode } from 'react'
import { AlertTriangle, Info, LockKeyhole } from 'lucide-react'
import { cn } from '../../lib/utils'

type AlertTone = 'danger' | 'info' | 'warning' | 'locked'

const toneStyles: Record<AlertTone, { wrapper: string; icon: ReactNode }> = {
  danger: {
    wrapper: 'border-danger/20 bg-danger-soft text-danger-strong',
    icon: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  },
  warning: {
    wrapper: 'border-warning/25 bg-warning-soft text-warning-strong',
    icon: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  },
  info: {
    wrapper: 'border-accent/15 bg-accent-soft text-accent-strong',
    icon: <Info className="h-4 w-4" aria-hidden="true" />,
  },
  locked: {
    wrapper: 'border-hairline bg-surface-secondary text-muted',
    icon: <LockKeyhole className="h-4 w-4" aria-hidden="true" />,
  },
}

export function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: AlertTone
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] leading-5',
        toneStyles[tone].wrapper,
        className,
      )}
    >
      <span className="mt-0.5 shrink-0">{toneStyles[tone].icon}</span>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
