import { cx } from './cx'

/** A solid rounded surface that groups related content. */
export function Card({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      className={cx('rounded-card bg-card p-4 text-fg ring-1 ring-separator', className)}
      {...props}
    />
  )
}
