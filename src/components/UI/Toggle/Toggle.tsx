import { FC, useMemo } from 'react';
import { IToggleProps, ToggleSizeType, ToggleVariantType } from './types';

const Toggle: FC<IToggleProps> = ({
  toggleSize = 'md',
  variant = 'primary',
  label,
  wrapperClassName = '',
  className = '',
  ...rest
}) => {
  const sizeClass = useMemo(() => {
    const mapping: Record<ToggleSizeType, string> = {
      xs: 'toggle-xs',
      sm: 'toggle-sm',
      md: '',
      lg: 'toggle-lg',
    };
    return mapping[toggleSize] || '';
  }, [toggleSize]);

  const variantClass = useMemo(() => {
    const mapping: Record<ToggleVariantType, string> = {
      default: '',
      primary: 'toggle-primary checked:bg-primary checked:text-primary-content',
      secondary: 'toggle-secondary',
      accent: 'toggle-accent',
      neutral: 'toggle-neutral',
      info: 'toggle-info',
      success: 'toggle-success',
      warning: 'toggle-warning',
      error: 'toggle-error',
    };
    return mapping[variant] || '';
  }, [variant]);

  const classes = ['toggle', sizeClass, variantClass, className]
    .filter(Boolean)
    .join(' ');

  const input = <input type="checkbox" className={classes} {...rest} />;

  if (label) {
    return (
      <label
        className={`inline-flex items-center cursor-pointer gap-3 w-fit ${wrapperClassName}`}
      >
        <span>{label}</span>
        {input}
      </label>
    );
  }

  return wrapperClassName ? (
    <div className={wrapperClassName}>{input}</div>
  ) : (
    input
  );
};

export default Toggle;
