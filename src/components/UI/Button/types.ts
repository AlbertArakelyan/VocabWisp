import { PropsWithChildren, ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonSizeType = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonVariantType =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';
export type ButtonStyleType = 'default' | 'outline' | 'soft' | 'dash' | 'ghost' | 'link';
export type ButtonShapeType = 'default' | 'square' | 'circle' | 'wide' | 'block';
export type ButtonIconPositionType = 'left' | 'right';

export interface IButtonProps
  extends PropsWithChildren,
    ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSizeType;
  variant?: ButtonVariantType;
  styleType?: ButtonStyleType;
  shape?: ButtonShapeType;
  icon?: ReactNode;
  iconPosition?: ButtonIconPositionType;
  isLoading?: boolean;
}
