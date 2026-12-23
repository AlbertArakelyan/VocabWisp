import { useRef } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

export type TabItem<T extends string> = {
  value: T
  label: string
  icon?: LucideIcon
  disabled?: boolean
}

type TabsProps<T extends string> = Omit<React.ComponentProps<'div'>, 'onChange'> & {
  items: TabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  /** Accessible name for the tab list. */
  label: string
}

/** Row of tabs (view switcher). Controlled. The caller renders the matching panel. */
export function Tabs<T extends string>({
  items,
  value,
  onValueChange,
  label,
  className,
  ...props
}: TabsProps<T>): React.JSX.Element {
  const listRef = useRef<HTMLDivElement>(null)

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const enabled = items.filter((i) => !i.disabled)
    const index = enabled.findIndex((i) => i.value === value)
    const step = e.key === 'ArrowRight' ? 1 : -1
    const next = enabled[(index + step + enabled.length) % enabled.length]
    if (!next) return
    e.preventDefault()
    onValueChange(next.value)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cx('flex items-center gap-1', className)}
      {...props}
    >
      {items.map(({ value: v, label: text, icon: Icon, disabled }) => {
        const active = v === value
        return (
          <button
            key={v}
            type="button"
            role="tab"
            data-value={v}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onValueChange(v)}
            className={cx(
              'inline-flex h-[34px] flex-1 items-center justify-center gap-2 rounded-button px-3 text-body whitespace-nowrap select-none',
              'compact:h-7 compact:text-compact',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
              'disabled:pointer-events-none disabled:opacity-50',
              active ? 'bg-fg/10 font-bold' : 'hover:bg-fg/5 active:bg-fg/10'
            )}
          >
            {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
            {text}
          </button>
        )
      })}
    </div>
  )
}
