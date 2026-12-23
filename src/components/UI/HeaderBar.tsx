import { cx } from './cx'

type HeaderBarProps = Omit<React.ComponentProps<'header'>, 'title'> & {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  /** Content on the left, usually flat buttons. */
  start?: React.ReactNode
  /** Content on the right, usually flat buttons. */
  end?: React.ReactNode
}

/** Top bar of a window, with a centered title and actions on both sides. */
export function HeaderBar({
  title,
  subtitle,
  start,
  end,
  className,
  ...props
}: HeaderBarProps): React.JSX.Element {
  return (
    <header
      className={cx(
        'grid h-[47px] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-1.5',
        'border-b border-separator bg-header text-fg',
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-1">{start}</div>
      <div className="flex min-w-0 flex-col items-center text-center">
        {title && <div className="truncate text-heading">{title}</div>}
        {subtitle && <div className="truncate text-caption text-fg-dim">{subtitle}</div>}
      </div>
      <div className="flex min-w-0 items-center justify-end gap-1">{end}</div>
    </header>
  )
}
