import { Toast } from "./UI/Toast";
import { dismissToast, useToast } from "../lib/toast";

/** Shows the current message from `showToast` at the bottom of the window. */
const Toaster = () => {
  const toast = useToast();

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <Toast
        key={toast.id}
        className="pointer-events-auto"
        message={toast.message}
        action={toast.action}
        onDismiss={dismissToast}
      />
    </div>
  );
};

export default Toaster;
