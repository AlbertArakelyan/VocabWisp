import { InputHTMLAttributes } from 'react';

export type ToggleSizeType = 'xs' | 'sm' | 'md' | 'lg';
export type ToggleVariantType =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

export interface IToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  toggleSize?: ToggleSizeType;
  variant?: ToggleVariantType;
  label?: string;
  wrapperClassName?: string;
}
