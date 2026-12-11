/**
 * Shared behaviour for modal dialogs and slide-over drawers.
 *
 * Handles body scroll locking, Escape-to-close, a simple focus trap, and focus
 * restoration to the trigger element. Centralising it keeps every overlay in
 * Club Desk keyboard-safe and consistent.
 */
import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useDialogBehavior(
  open: boolean,
  onClose: () => void,
  panelRef: RefObject<HTMLElement | null>,
): void {
  const closeRef = useRef(onClose)

  // Keep the latest close callback without re-running the trap effect on every
  // parent render. Refs must not be written during render, so this lives in an
  // effect of its own; effects run in declaration order before the trap.
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Wait one frame so the panel exists and its animation has started.
    const focusTimer = window.setTimeout(() => {
      const target = panelRef.current
      if (!target) return
      const firstFocusable = target.querySelector<HTMLElement>(FOCUSABLE)
      ;(firstFocusable ?? target).focus()
    }, 30)

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (element) => element.offsetParent !== null,
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [open, panelRef])
}
