export interface DatabaseInfo {
  name: string;
  path: string;
}

export interface Databases {
  /** `null` until a database is created or opened. */
  current: DatabaseInfo | null;
  /** Last opened first. */
  recent: DatabaseInfo[];
}
