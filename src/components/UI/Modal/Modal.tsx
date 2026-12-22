import { FC } from 'react';
import { X } from 'lucide-react';
import Button from '../Button/Button';
import { IModalProps } from './types';

const Modal: FC<IModalProps> = ({
  isOpen,
  onClose,
  title,
  actions,
  children,
  className = '',
  ...rest
}) => {
  const classes = ['modal', isOpen ? 'modal-open' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      <div className="modal-box relative">
        <Button
          type="button"
          size="sm"
          shape="circle"
          styleType="ghost"
          className="absolute right-2 top-2"
          aria-label="Close"
          icon={<X size={18} />}
          onClick={onClose}
        />
        {title && <h3 className="text-lg font-bold">{title}</h3>}
        <div className="py-4">{children}</div>
        {actions && <div className="modal-action">{actions}</div>}
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
};

export default Modal;
