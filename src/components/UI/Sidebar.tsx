import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

type SidebarProps = React.ComponentProps<'nav'> & {
  /** Optional small heading above the rows. */
  heading?: React.ReactNode
}

/** Side list for navigation or sources. Fill it with SidebarRow items. */
export function Sidebar({
  heading,
  className,
  children,
  ...props
}: SidebarProps): React.JSX.Element {
  return (
    <nav className={cx('flex h-full flex-col bg-sidebar text-fg', className)} {...props}>
      {heading && (
        <div className="px-4 pt-3 pb-1 text-caption font-bold text-fg-dim compact:px-3">
          {heading}
        </div>
      )}
      <ul className="flex flex-col gap-0.5 overflow-y-auto p-1.5">{children}</ul>
    </nav>
  )
}

type SidebarRowProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  label: React.ReactNode
  subtitle?: React.ReactNode
  icon?: LucideIcon
  selected?: boolean
  /** Content at the right end inside the row, like a count or a status icon. */
  suffix?: React.ReactNode
  /** A separate control after the row, like a small icon button. Shown on hover, focus and selection. */
  action?: React.ReactNode
}

export function SidebarRow({
  label,
  subtitle,
  icon: Icon,
  selected = false,
  suffix,
  action,
  className,
  type = 'button',
  ...props
}: SidebarRowProps): React.JSX.Element {
  return (
    <li className="group relative flex items-center">
      <button
        type={type}
        aria-current={selected || undefined}
        className={cx(
          'flex min-h-9 w-full items-center gap-3 rounded-button px-2.5 py-1 text-left select-none',
          'compact:min-h-7 compact:gap-2 compact:px-2',
          'transition-colors duration-150',
          'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent/50',
          'disabled:pointer-events-none disabled:opacity-50',
          selected ? 'bg-fg/10 hover:bg-fg/15' : 'hover:bg-fg/5 active:bg-fg/10',
          className
        )}
        {...props}
      >
        {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body compact:text-compact">{label}</span>
          {subtitle && <span className="truncate text-caption text-fg-dim">{subtitle}</span>}
        </span>
        {suffix && <span className="shrink-0 text-caption text-fg-dim">{suffix}</span>}
        {action && <span className="w-7 shrink-0" aria-hidden />}
      </button>
      {action && (
        <span
          className={cx(
            'absolute right-1 flex items-center',
            'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100',
            selected && 'opacity-100'
          )}
        >
          {action}
        </span>
      )}
    </li>
  )
}
