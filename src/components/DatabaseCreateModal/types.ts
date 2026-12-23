import { DatabaseInfo } from "../../services/databases/databasesTypes";

export interface IDatabaseCreateModalProps {
  /** Leave out when no database is open: the modal then can't be closed and offers opening a file. */
  onClose?: () => void;
  /** Called after a database was created or opened. */
  onDatabaseOpened: () => Promise<void>;
  /** The last used database, when it couldn't be opened. */
  unavailableDatabase?: DatabaseInfo;
}
