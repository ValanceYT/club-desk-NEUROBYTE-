/**
 * Form primitives.
 * Inputs deliberately share the same 40px height, 12px radius, hairline border,
 * and Apple-blue focus treatment so forms read as one system.
 */
import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/utils'

const controlBase =
  'w-full rounded-xl border border-hairline bg-surface px-3 text-sm text-ink shadow-[inset_0_1px_1px_rgba(0,0,0,0.02)] transition placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(controlBase, 'h-10', className)} {...props} />
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(controlBase, 'min-h-[96px] resize-y py-2.5', className)} {...props} />
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(controlBase, 'h-10 cursor-pointer pr-8', className)} {...props}>
        {children}
      </select>
    )
  },
)

interface FormFieldProps {
  label: string
  htmlFor: string
  hint?: string
  optional?: boolean
  children: ReactNode
  className?: string
}

/** Label + optional hint + control, with a consistent 6px rhythm. */
export function FormField({ label, htmlFor, hint, optional, children, className }: FormFieldProps) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {optional ? <span className="text-[11px] text-faint">Optional</span> : null}
      </div>
      {children}
      {hint ? <p className="text-xs leading-5 text-faint">{hint}</p> : null}
    </div>
  )
}
