import { Databases } from "../../../services/databases/databasesTypes";

/** Passed to the pages through the router's `Outlet`. */
export interface IMainLayoutContext {
  databases: Databases;
  reloadDatabases: () => Promise<void>;
}
