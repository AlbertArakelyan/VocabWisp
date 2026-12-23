import { cx } from './cx'

type ProgressBarProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** Progress from 0 to 1. */
  value: number
  /** Accessible name, for example "Importing words". */
  label: string
}

/** Thin bar showing how far a task has come. */
export function ProgressBar({
  value,
  label,
  className,
  ...props
}: ProgressBarProps): React.JSX.Element {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cx('h-1.5 w-full overflow-hidden rounded-full bg-fg/15', className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-200"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
