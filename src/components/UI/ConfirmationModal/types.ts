import { ButtonVariantType } from '../Button/types';

export interface IConfirmationModalProps {
  isOpen: boolean;
  message: string;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariantType;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}
