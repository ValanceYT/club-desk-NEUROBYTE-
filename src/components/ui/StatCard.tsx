/**
 * Compact metric card.
 * Used by the dashboard executive overview and event workspace header. The value
 * is tabular so figures stay aligned as they update.
 */
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Card } from './Card'

type StatTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning'

const tones: Record<StatTone, string> = {
  neutral: 'bg-surface-tertiary text-muted',
  accent: 'bg-accent-soft text-accent-strong',
  danger: 'bg-danger-soft text-danger-strong',
  success: 'bg-success-soft text-success-strong',
  warning: 'bg-warning-soft text-warning-strong',
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  className,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon: LucideIcon
  tone?: StatTone
  className?: string
}) {
  return (
    <Card className={cn('flex min-w-0 items-start gap-3 p-4', className)}>
      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-muted">{label}</p>
        <p className="tnum mt-0.5 text-[22px] font-semibold leading-7 tracking-[-0.03em] text-ink">{value}</p>
        {hint ? <p className="mt-0.5 truncate text-[10px] text-faint">{hint}</p> : null}
      </div>
    </Card>
  )
}
