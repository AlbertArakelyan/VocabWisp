import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

/** A card holding rows separated by thin lines. Fill it with Row items. */
export function BoxedList({ className, ...props }: React.ComponentProps<'ul'>): React.JSX.Element {
  return (
    <ul
      className={cx(
        'flex flex-col divide-y divide-separator overflow-hidden rounded-card bg-card ring-1 ring-separator',
        className
      )}
      {...props}
    />
  )
}

type RowProps = Omit<React.ComponentProps<'li'>, 'title' | 'onClick'> & {
  title: React.ReactNode
  subtitle?: React.ReactNode
  icon?: LucideIcon
  /** Short value shown at the right end in dim text, like "1920x1080". */
  value?: React.ReactNode
  /** Other content at the right end, like a switch or a button. */
  suffix?: React.ReactNode
  /** Makes the whole row clickable. */
  onClick?: () => void
  disabled?: boolean
  /** Lets a long title wrap onto more lines instead of being cut off. */
  wrap?: boolean
}

export function Row({
  title,
  subtitle,
  icon: Icon,
  value,
  suffix,
  onClick,
  disabled,
  wrap,
  className,
  ...props
}: RowProps): React.JSX.Element {
  const content = (
    <>
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cx(wrap ? 'break-words' : 'truncate', 'text-body compact:text-compact')}>
          {title}
        </span>
        {subtitle && <span className="truncate text-caption text-fg-dim">{subtitle}</span>}
      </span>
      {value !== undefined && (
        <span className="max-w-[60%] shrink-0 truncate text-right text-body text-fg-dim compact:text-compact">
          {value}
        </span>
      )}
      {suffix && <span className="flex shrink-0 items-center gap-2">{suffix}</span>}
    </>
  )

  const layout = cx(
    'flex min-h-[50px] w-full items-center gap-3 px-3 py-2 text-left',
    'compact:min-h-10 compact:gap-2 compact:px-2.5 compact:py-1.5'
  )

  return (
    <li className={cx(disabled && 'opacity-50', className)} {...props}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={cx(
            layout,
            'transition-colors duration-150 select-none hover:bg-fg/5 active:bg-fg/10',
            'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent/50',
            'disabled:pointer-events-none'
          )}
        >
          {content}
        </button>
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  )
}
