import { useId, useState, FormEvent } from "react";
import { Button } from "../UI/Button";
import { Input } from "../UI/Input";
import { Modal } from "../UI/Modal";
import { showToast } from "../../lib/toast";
import {
  createDatabase,
  openDatabase,
  pickDatabaseFile,
  pickDatabaseFolder,
} from "../../services/databases/databasesService";
import { IDatabaseCreateModalProps } from "./types";

const VALID_NAME = /^[A-Za-z0-9_-]+$/;

const DatabaseCreateModal = ({
  onClose,
  onDatabaseOpened,
  unavailableDatabase,
}: IDatabaseCreateModalProps) => {
  const formId = useId();
  const hintId = useId();
  const [name, setName] = useState("");
  const [directory, setDirectory] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isNameValid = VALID_NAME.test(name);
  const showNameError = name !== "" && !isNameValid;

  /** Runs one action at a time and shows its error. The form keeps its values. */
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      console.error("Database action failed:", err);
      showToast(String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSelectLocation = () =>
    run(async () => {
      const folder = await pickDatabaseFolder();
      if (folder) setDirectory(folder);
    });

  const handleOpenExisting = () =>
    run(async () => {
      const path = await pickDatabaseFile();
      if (!path) return;
      await openDatabase(path);
      await onDatabaseOpened();
    });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isNameValid || !directory || busy) return;

    run(async () => {
      await createDatabase(name, directory);
      await onDatabaseOpened();
      showToast("Database created");
      onClose?.();
    });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Create Database"
      actions={
        <>
          {onClose ? (
            <Button onClick={onClose} disabled={busy}>
              Cancel
            </Button>
          ) : (
            <Button onClick={handleOpenExisting} disabled={busy}>
              Open existing
            </Button>
          )}
          <Button
            type="submit"
            form={formId}
            variant="accent"
            disabled={!isNameValid || !directory || busy}
          >
            Create
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        {!onClose && (
          <p className="break-words text-fg-dim">
            {unavailableDatabase
              ? `Couldn't open "${unavailableDatabase.name}" from ${unavailableDatabase.path}. Open it from its new location, or create a new database.`
              : "Your words are saved in a database file. Choose its name and where to keep it."}
          </p>
        )}

        <div>
          <Input
            type="text"
            label="Name"
            placeholder="e.g. my-words"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={showNameError}
            aria-describedby={hintId}
            autoComplete="off"
            spellCheck={false}
          />
          <p
            id={hintId}
            className={`mt-1.5 text-caption ${showNameError ? "text-danger-fg" : "text-fg-dim"}`}
          >
            Letters, numbers, dashes and underscores only
          </p>
        </div>

        <div>
          <p className="mb-1.5 text-caption font-bold text-fg-dim">Location</p>
          <div className="flex items-center gap-3">
            <Button onClick={handleSelectLocation} disabled={busy}>
              Select Location
            </Button>
            <span className="min-w-0 flex-1 truncate text-fg-dim" title={directory ?? undefined}>
              {directory ?? "No folder selected"}
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default DatabaseCreateModal;
