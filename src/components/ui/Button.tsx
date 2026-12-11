/**
 * Button primitive.
 * One place defines the tactile press state, focus treatment, and variants so
 * every action in Club Desk feels like part of the same macOS-native system.
 */
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
type ButtonSize = 'sm' | 'md' | 'icon' | 'icon-sm'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white shadow-[0_1px_2px_rgba(0,80,180,0.24)] hover:bg-accent-strong disabled:hover:bg-accent',
  secondary:
    'border border-hairline bg-surface text-ink shadow-card hover:bg-surface-tertiary disabled:hover:bg-surface',
  ghost: 'text-muted hover:bg-surface-tertiary hover:text-ink',
  danger: 'bg-danger-soft text-danger-strong hover:bg-danger/15',
  soft: 'bg-accent-soft text-accent-strong hover:bg-accent/15',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  icon: 'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
}

/** Accessible, consistent button used for all clickable actions. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'secondary', size = 'md', type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition duration-150 ease-apple active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
})

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

/**
 * Router link styled exactly like a button.
 * Used for navigation actions ("View all events") that should read as buttons for
 * sighted users but keep real anchor semantics for keyboard and middle-click.
 */
export function ButtonLink({
  className,
  variant = 'secondary',
  size = 'md',
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition duration-150 ease-apple active:scale-[0.985]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
