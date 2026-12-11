/**
 * Toast provider.
 * Toasts sit above the mobile bottom navigation, auto-dismiss after a short
 * delay, and can always be dismissed manually. They never steal focus.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { newId } from '../../lib/utils'
import { ToastContext, type ToastInput, type ToastTone } from './toastContext'

interface ToastItem extends Required<Pick<ToastInput, 'title'>> {
  id: string
  description?: string
  tone: ToastTone
}

const toneStyles: Record<ToastTone, { icon: ReactNode; surface: string }> = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-success-strong" aria-hidden="true" />,
    surface: 'border-success/20',
  },
  error: {
    icon: <AlertCircle className="h-4 w-4 text-danger-strong" aria-hidden="true" />,
    surface: 'border-danger/25',
  },
  info: {
    icon: <Info className="h-4 w-4 text-accent-strong" aria-hidden="true" />,
    surface: 'border-hairline',
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const timers = useRef(new Map<string, number>())

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = newId('toast')
      const item: ToastItem = {
        id,
        title: input.title,
        description: input.description,
        tone: input.tone ?? 'info',
      }
      // Cap the stack so repeated interactions cannot cover the app.
      setItems((current) => [...current.slice(-2), item])
      const timer = window.setTimeout(() => dismiss(id), input.duration ?? 4200)
      timers.current.set(id, timer)
    },
    [dismiss],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      for (const timer of activeTimers.values()) window.clearTimeout(timer)
      activeTimers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {createPortal(
        <div
          className="pointer-events-none fixed inset-x-4 bottom-20 z-[100] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[360px]"
          aria-live="polite"
          aria-atomic="false"
        >
          {items.map((item) => (
            <div
              key={item.id}
              role={item.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface px-3.5 py-3 shadow-popover animate-toast-in',
                toneStyles[item.tone].surface,
              )}
            >
              <span className="mt-0.5 shrink-0">{toneStyles[item.tone].icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-xs leading-5 text-muted">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-faint transition hover:bg-surface-tertiary hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}
