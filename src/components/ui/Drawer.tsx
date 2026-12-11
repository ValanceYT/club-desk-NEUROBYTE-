/**
 * Right-hand slide-over used for task inspection.
 * On phones it takes the full width; on desktop it is a 520px inspector so the
 * event board remains visible behind it.
 */
import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'
import { cn } from '../../lib/utils'
import { Button } from './Button'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  children: ReactNode
  footer?: ReactNode
  widthClass?: string
}

export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  widthClass = 'sm:max-w-[520px]',
}: DrawerProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  useDialogBehavior(open, onClose, panelRef)

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] bg-black/25 backdrop-blur-[1px] animate-fade-in dark:bg-black/60">
      <div
        className="absolute inset-0"
        aria-hidden="true"
        onMouseDown={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 right-0 flex w-full flex-col border-l border-hairline bg-surface shadow-popover outline-none animate-slide-in',
          widthClass,
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-faint">
                {eyebrow}
              </p>
            ) : null}
            <h2 id={titleId} className="break-words text-xl font-semibold leading-tight tracking-[-0.03em]">
              {title}
            </h2>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close task details">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? (
          <div className="safe-bottom border-t border-hairline bg-surface-secondary px-5 py-4 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
