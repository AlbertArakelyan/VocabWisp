import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

const variants = {
  flat: 'bg-transparent hover:bg-fg/10 active:bg-fg/20 text-fg',
  default: 'bg-fg/10 hover:bg-fg/15 active:bg-fg/30 text-fg',
  accent: 'bg-accent hover:bg-accent/90 active:bg-accent/80 text-white'
}

const pressedFlat = 'bg-fg/15 hover:bg-fg/20 active:bg-fg/30 text-fg'

type IconButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  icon: LucideIcon
  /** Used for aria-label and the tooltip. Required, since there is no visible text. */
  label: string
  variant?: keyof typeof variants
  circular?: boolean
  /** Shows the button as switched on, for toggles like mute. */
  pressed?: boolean
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'flat',
  circular = false,
  pressed,
  className,
  type = 'button',
  ...props
}: IconButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cx(
        'inline-flex size-[34px] shrink-0 items-center justify-center select-none',
        'compact:size-7',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
        'disabled:pointer-events-none disabled:opacity-50',
        circular ? 'rounded-full' : 'rounded-button',
        // A pressed flat button gets its own fill. Adding it on top of bg-transparent
        // would not work, since both set the same property.
        pressed && variant === 'flat' ? pressedFlat : variants[variant],
        className
      )}
      {...props}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  )
}
