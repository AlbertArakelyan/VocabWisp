import { cx } from './cx'

type ToggleProps = Omit<React.ComponentProps<'button'>, 'children' | 'onChange'> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Accessible name. Required, since the toggle has no visible label. */
  label: string
}

/** On and off switch, usually the suffix of a Row. Controlled. */
export function Toggle({
  checked,
  onCheckedChange,
  label,
  className,
  type = 'button',
  ...props
}: ToggleProps): React.JSX.Element {
  return (
    <button
      type={type}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cx(
        'inline-flex h-[26px] w-12 shrink-0 items-center rounded-full p-[3px] select-none',
        'transition-colors duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
        'disabled:pointer-events-none disabled:opacity-50',
        checked ? 'bg-accent hover:bg-accent/90' : 'bg-fg/20 hover:bg-fg/25',
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cx(
          'size-5 rounded-full bg-knob shadow-sm shadow-black/30 transition-transform duration-200',
          checked && 'translate-x-[22px]'
        )}
      />
    </button>
  )
}
