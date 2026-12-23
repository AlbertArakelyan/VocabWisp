import { cx } from './cx'
import { Slider } from './Slider'

type SliderRowProps = Omit<React.ComponentProps<'li'>, 'title'> & {
  /** Label above the slider. Also its accessible name. */
  title: string
  /** The current value as text, shown at the right, like "60 minutes". */
  valueText: string
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step: number
  disabled?: boolean
}

/** A row for a BoxedList with a label, its value and a slider under them. Controlled. */
export function SliderRow({
  title,
  valueText,
  value,
  onValueChange,
  min,
  max,
  step,
  disabled,
  className,
  ...props
}: SliderRowProps): React.JSX.Element {
  return (
    <li
      className={cx(
        'flex flex-col gap-1.5 px-3 py-2.5 compact:gap-1 compact:px-2.5 compact:py-2',
        disabled && 'opacity-50',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3 compact:gap-2">
        <span className="min-w-0 flex-1 truncate text-body compact:text-compact">{title}</span>
        <span className="shrink-0 text-body text-fg-dim tabular-nums compact:text-compact">
          {valueText}
        </span>
      </div>
      <Slider
        label={title}
        aria-valuetext={valueText}
        value={value}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
      />
    </li>
  )
}
