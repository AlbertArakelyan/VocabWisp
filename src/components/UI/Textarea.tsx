import { cx } from './cx'

/** Multi-line text entry. Needs an aria-label, or a label that points to its id. */
export function Textarea({
  className,
  rows = 4,
  ...props
}: React.ComponentProps<'textarea'>): React.JSX.Element {
  return (
    <textarea
      rows={rows}
      className={cx(
        'block w-full min-w-0 resize-y rounded-button bg-fg/10 px-2.5 py-[7px] text-body text-fg',
        'select-text placeholder:text-fg-dim',
        'compact:py-[5px] compact:text-compact',
        'outline-accent/50 focus-visible:outline-2',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}
