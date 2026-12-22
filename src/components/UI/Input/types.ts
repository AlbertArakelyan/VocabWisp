import { InputHTMLAttributes, ReactNode } from 'react';

export type InputSizeType = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type InputVariantType =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';
export type InputStyleType = 'default' | 'ghost';
export type InputIconPositionType = 'left' | 'right';

export interface IInputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: InputSizeType;
  variant?: InputVariantType;
  styleType?: InputStyleType;
  icon?: ReactNode;
  iconPosition?: InputIconPositionType;
  label?: string;
  error?: string;
  wrapperClassName?: string;
}
