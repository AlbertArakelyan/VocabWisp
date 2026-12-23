import { Button, type ButtonVariant } from './Button'
import { Modal } from './Modal'

type ConfirmationModalProps = Omit<
  React.ComponentProps<typeof Modal>,
  'title' | 'children' | 'actions' | 'onClose'
> & {
  message: React.ReactNode
  title?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: ButtonVariant
  isLoading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Asks the user to confirm an action before it happens. */
export function ConfirmationModal({
  message,
  title = 'Are you sure?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'accent',
  isLoading = false,
  onConfirm,
  onCancel,
  ...props
}: ConfirmationModalProps): React.JSX.Element {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      actions={
        <>
          <Button onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} disabled={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
      {...props}
    >
      <p className="break-words">{message}</p>
    </Modal>
  )
}
