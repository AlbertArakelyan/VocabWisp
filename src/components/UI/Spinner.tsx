import { LoaderCircle } from 'lucide-react'
import { cx } from './cx'

const sizes = {
  small: 'size-4',
  large: 'size-8'
}

type SpinnerProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  size?: keyof typeof sizes
  /** Read by screen readers. */
  label?: string
}

/** Shows that something is loading when progress is unknown. Takes the text color of its parent. */
export function Spinner({
  size = 'small',
  label = 'Loading',
  className,
  ...props
}: SpinnerProps): React.JSX.Element {
  return (
    <span role="status" aria-label={label} className={cx('inline-flex', className)} {...props}>
      <LoaderCircle className={cx('animate-spin', sizes[size])} aria-hidden />
    </span>
  )
}
