import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

type InputProps = React.ComponentProps<'input'> & {
  /** Visible label above the field. Without it, pass aria-label. */
  label?: string
  /** Shown inside the field, on the left. */
  icon?: LucideIcon
}

/** Single-line text entry. className goes on the wrapper, the other props on the input. */
export function Input({
  label,
  icon: Icon,
  className,
  ...props
}: InputProps): React.JSX.Element {
  return (
    <label className={cx('flex flex-col gap-1.5 text-fg', className)}>
      {label && <span className="text-caption font-bold text-fg-dim">{label}</span>}
      <span className="relative flex items-center">
        {Icon && (
          <Icon className="pointer-events-none absolute left-2.5 size-4 text-fg-dim" aria-hidden />
        )}
        <input
          className={cx(
            'h-[34px] w-full min-w-0 rounded-button bg-fg/10 text-body select-text placeholder:text-fg-dim',
            'compact:h-7 compact:text-compact',
            'outline-accent/50 focus-visible:outline-2',
            'disabled:pointer-events-none disabled:opacity-50',
            Icon ? 'pr-2.5 pl-9' : 'px-2.5'
          )}
          {...props}
        />
      </span>
    </label>
  )
}
