import { PropsWithChildren, HTMLAttributes, ReactNode } from 'react';

export interface IModalProps
  extends PropsWithChildren,
    HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  actions?: ReactNode;
}
