import { FC, useMemo } from 'react';
import {
  ButtonSizeType,
  ButtonVariantType,
  ButtonStyleType,
  ButtonShapeType,
  IButtonProps,
} from './types';

const Button: FC<IButtonProps> = ({
  children,
  size = 'md',
  variant = 'primary',
  styleType = 'default',
  shape = 'default',
  icon,
  iconPosition = 'left',
  isLoading,
  className = '',
  disabled,
  ...rest
}) => {
  const sizeClass = useMemo(() => {
    const mapping: Record<ButtonSizeType, string> = {
      xs: 'btn-xs',
      sm: 'btn-sm',
      md: '',
      lg: 'btn-lg',
      xl: 'btn-xl',
    };
    return mapping[size] || '';
  }, [size]);

  const variantClass = useMemo(() => {
    const mapping: Record<ButtonVariantType, string> = {
      neutral: 'btn-neutral',
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      accent: 'btn-accent',
      info: 'btn-info',
      success: 'btn-success',
      warning: 'btn-warning',
      error: 'btn-error',
    };
    return mapping[variant] || 'btn-primary';
  }, [variant]);

  const styleClass = useMemo(() => {
    const mapping: Record<ButtonStyleType, string> = {
      default: '',
      outline: 'btn-outline',
      soft: 'btn-soft',
      dash: 'btn-dash',
      ghost: 'btn-ghost',
      link: 'btn-link',
    };
    return mapping[styleType] || '';
  }, [styleType]);

  const shapeClass = useMemo(() => {
    const mapping: Record<ButtonShapeType, string> = {
      default: '',
      square: 'btn-square',
      circle: 'btn-circle',
      wide: 'btn-wide',
      block: 'btn-block',
    };
    return mapping[shape] || '';
  }, [shape]);

  const classes = ['btn', variantClass, sizeClass, styleClass, shapeClass, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={classes}
      disabled={disabled || isLoading}
      {...rest}
    >
      {icon && iconPosition === 'left' && icon}
      {children}
      {icon && iconPosition === 'right' && icon}
    </button>
  );
};

export default Button;
