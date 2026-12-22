import { FC, useMemo } from 'react';
import {
  InputSizeType,
  InputVariantType,
  InputStyleType,
  IInputProps,
} from './types';

// TODO: native context menu is disabled globally (see src/main.tsx).
// If we ever need right-click actions on inputs (cut/copy/paste, etc.),
// build a custom menu using DaisyUI's `menu` component instead of
// re-enabling the browser one.

const Input: FC<IInputProps> = ({
  inputSize = 'md',
  variant = 'default',
  styleType = 'default',
  icon,
  iconPosition = 'right',
  label,
  error,
  wrapperClassName = '',
  className = '',
  ...rest
}) => {
  const sizeClass = useMemo(() => {
    const mapping: Record<InputSizeType, string> = {
      xs: 'input-xs',
      sm: 'input-sm',
      md: '',
      lg: 'input-lg',
      xl: 'input-xl',
    };
    return mapping[inputSize] || '';
  }, [inputSize]);

  const variantClass = useMemo(() => {
    const resolvedVariant = error ? 'error' : variant;
    const mapping: Record<InputVariantType, string> = {
      default: '',
      primary: 'input-primary',
      secondary: 'input-secondary',
      accent: 'input-accent',
      neutral: 'input-neutral',
      info: 'input-info',
      success: 'input-success',
      warning: 'input-warning',
      error: 'input-error',
    };
    return mapping[resolvedVariant] || '';
  }, [variant, error]);

  const styleClass = useMemo(() => {
    const mapping: Record<InputStyleType, string> = {
      default: '',
      ghost: 'input-ghost',
    };
    return mapping[styleType] || '';
  }, [styleType]);

  const classes = ['input', sizeClass, variantClass, styleClass, className]
    .filter(Boolean)
    .join(' ');

  const fieldControl = (
    <div className="relative">
      <input className={classes} {...rest} />
      {icon && (
        <div
          className={`absolute top-1/2 -translate-y-1/2 ${iconPosition === 'left' ? 'left-2' : 'right-2'}`}
        >
          {icon}
        </div>
      )}
    </div>
  );

  return (
    <div className={`relative ${wrapperClassName}`}>
      {label ? (
        <fieldset className="fieldset">
          <legend className="fieldset-legend">{label}</legend>
          {fieldControl}
        </fieldset>
      ) : (
        fieldControl
      )}
      {error && (
        <p className="text-error-content text-sm absolute top-full mt-1">{error}</p>
      )}
    </div>
  );
};

export default Input;
