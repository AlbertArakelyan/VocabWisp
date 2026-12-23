import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

type EmptyStateProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  icon?: LucideIcon
  title: React.ReactNode
  description?: React.ReactNode
  /** Actions shown under the text, usually one pill button. */
  children?: React.ReactNode
}

/** Centered message for an empty page or section, with an optional action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
  ...props
}: EmptyStateProps): React.JSX.Element {
  return (
    <div
      className={cx(
        'flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-fg',
        className
      )}
      {...props}
    >
      {Icon && <Icon className="mb-3 size-16 text-fg-dim" strokeWidth={1.5} aria-hidden />}
      <h2 className="text-title-2">{title}</h2>
      {description && <p className="max-w-sm text-body text-fg-dim">{description}</p>}
      {children && <div className="mt-3 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
