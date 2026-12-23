import { cx } from './cx'

const variants = {
  default: 'bg-fg/10 hover:bg-fg/15 active:bg-fg/30 text-fg',
  accent: 'bg-accent hover:bg-accent/90 active:bg-accent/80 text-white',
  danger: 'bg-danger hover:bg-danger/90 active:bg-danger/80 text-white',
  flat: 'bg-transparent hover:bg-fg/10 active:bg-fg/20 text-fg'
}

export type ButtonVariant = keyof typeof variants

type ButtonProps = React.ComponentProps<'button'> & {
  variant?: ButtonVariant
  /** Fully rounded with wider padding, for big standalone actions. */
  pill?: boolean
}

export function Button({
  variant = 'default',
  pill = false,
  className,
  type = 'button',
  ...props
}: ButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex h-[34px] shrink-0 items-center justify-center gap-2 text-body font-bold whitespace-nowrap select-none',
        'compact:h-7 compact:text-compact',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
        'disabled:pointer-events-none disabled:opacity-50',
        '[&_svg]:size-4 [&_svg]:shrink-0',
        pill ? 'rounded-full px-8 compact:px-5' : 'rounded-button px-[17px] compact:px-3',
        variants[variant],
        className
      )}
      {...props}
    />
  )
}
