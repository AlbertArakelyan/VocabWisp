import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cx } from './cx'
import { IconButton } from './IconButton'

type ModalProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  isOpen: boolean
  /** Called by the close button, Escape and a click outside. Without it, none of them close it. */
  onClose?: () => void
  title: React.ReactNode
  /** Buttons at the bottom, the main action last. */
  actions?: React.ReactNode
}

/** Dialog on top of a dimmed window. Controlled. */
export function Modal({
  isOpen,
  onClose,
  title,
  actions,
  className,
  children,
  ...props
}: ModalProps): React.JSX.Element | null {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  // Moves focus into the dialog, and back to where it was on close.
  useEffect(() => {
    if (!isOpen) return
    const previous = document.activeElement
    dialogRef.current?.focus()
    return () => {
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !onClose) return
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          'relative flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-card bg-dialog p-5',
          'text-body text-fg shadow-lg ring-1 shadow-black/40 ring-separator outline-none',
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-3">
          <h2 id={titleId} className="min-w-0 flex-1 truncate text-title-4">
            {title}
          </h2>
          {onClose && <IconButton icon={X} label="Close" circular onClick={onClose} />}
        </div>
        <div>{children}</div>
        {actions && <div className="flex justify-end gap-2">{actions}</div>}
      </div>
    </div>
  )
}
