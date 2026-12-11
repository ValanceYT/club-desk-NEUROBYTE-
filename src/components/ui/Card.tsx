/**
 * Surface primitives.
 * Cards use a single hairline border and ambient layered shadow rather than
 * heavy drop shadows, keeping dense operational screens calm.
 */
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-2xl border border-hairline bg-surface shadow-card', className)}
      {...props}
    />
  )
}

interface SectionHeaderProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

/** Compact heading row used at the top of cards and panels. */
export function SectionHeader({ title, description, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
