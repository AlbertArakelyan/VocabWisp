import { X } from 'lucide-react'
import { cx } from './cx'

type ToastProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  message: React.ReactNode
  /** A flat button before the close button, like "Undo". */
  action?: { label: string; onClick: () => void }
  /** Shows a close button when set. */
  onDismiss?: () => void
}

/**
 * Short message near the bottom of the window, like "Failed to add word". The caller decides
 * where it sits (usually absolute, bottom center) and when it goes away.
 */
export function Toast({
  message,
  action,
  onDismiss,
  className,
  ...props
}: ToastProps): React.JSX.Element {
  return (
    <div
      role="status"
      className={cx(
        'flex min-h-10 max-w-md items-center gap-2 rounded-full bg-popover py-1 pr-1 pl-4 text-body text-fg',
        'shadow-md ring-1 ring-separator',
        !onDismiss && !action && 'pr-4',
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{message}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={cx(
            'inline-flex h-8 shrink-0 items-center rounded-full px-3 text-body font-bold whitespace-nowrap',
            'transition-colors duration-150 hover:bg-fg/10 active:bg-fg/20',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50'
          )}
        >
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          aria-label="Close"
          title="Close"
          onClick={onDismiss}
          className={cx(
            'inline-flex size-8 shrink-0 items-center justify-center rounded-full',
            'transition-colors duration-150 hover:bg-fg/10 active:bg-fg/20',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50'
          )}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
