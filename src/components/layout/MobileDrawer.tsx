/**
 * Mobile navigation drawer.
 * Reuses the desktop sidebar content so event shortcuts and settings stay
 * reachable on phones without duplicating navigation logic.
 */
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'
import { Button } from '../ui/Button'
import { SidebarContent } from './Sidebar'

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null)
  useDialogBehavior(open, onClose, panelRef)

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] bg-black/30 animate-fade-in dark:bg-black/60 lg:hidden">
      <div className="absolute inset-0" aria-hidden="true" onMouseDown={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col border-r border-hairline bg-surface-secondary shadow-popover outline-none animate-slide-in-left"
      >
        <div className="absolute right-2.5 top-4 z-10">
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close navigation menu">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <SidebarContent onNavigate={onClose} />
      </div>
    </div>,
    document.body,
  )
}
