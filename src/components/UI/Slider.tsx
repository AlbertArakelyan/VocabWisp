import { cx } from './cx'

type SliderProps = Omit<
  React.ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
> & {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Accessible name. Required, since the slider has no visible label. */
  label: string
}

/**
 * Horizontal slider, for picking a number in a range. Controlled.
 * A native range input sits on top (invisible) for mouse, keyboard and screen readers,
 * and the visible track, fill and knob are drawn underneath.
 */
export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  disabled,
  className,
  ...props
}: SliderProps): React.JSX.Element {
  const range = max - min
  const pct = range > 0 ? Math.min(100, Math.max(0, ((value - min) / range) * 100)) : 0

  return (
    <div
      className={cx(
        'group relative flex h-5 w-full items-center',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
    >
      <div className="h-1 w-full overflow-hidden rounded-full bg-fg/15">
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <div
        aria-hidden
        className={cx(
          'pointer-events-none absolute size-4 rounded-full bg-knob shadow-sm shadow-black/30',
          'group-has-[input:focus-visible]:outline-2 group-has-[input:focus-visible]:outline-offset-2 group-has-[input:focus-visible]:outline-accent/50'
        )}
        style={{ left: `calc(${pct}% - ${(pct / 100) * 16}px)` }}
      />
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onValueChange(Number(e.target.value))}
        className={cx(
          'absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none opacity-0',
          '[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none'
        )}
        {...props}
      />
    </div>
  )
}
