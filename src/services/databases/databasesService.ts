import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { Databases } from "./databasesTypes";

export const getDatabases = (): Promise<Databases> => invoke<Databases>("get_databases");

// These two reject with a message that can be shown to the user.

/** Creates `<name>.db` in the folder and switches to it. */
export const createDatabase = (name: string, directory: string): Promise<void> =>
  invoke<void>("create_database", { name, directory });

/** Switches to an existing database file. */
export const openDatabase = (path: string): Promise<void> =>
  invoke<void>("open_database", { path });

// Native pickers. They resolve to `null` when the user cancels.

export const pickDatabaseFolder = (): Promise<string | null> =>
  open({ directory: true, multiple: false, title: "Select Location" });

export const pickDatabaseFile = (): Promise<string | null> =>
  open({
    multiple: false,
    title: "Open Database",
    filters: [{ name: "VocabWisp database", extensions: ["db"] }],
  });
