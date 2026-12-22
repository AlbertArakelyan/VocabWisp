import { invoke } from "@tauri-apps/api/core";
import { Settings } from "./settingsTypes";

// Thin IPC wrappers — no try/catch here. Callers handle .then/.catch so they
// can decide how to surface errors (toast, console, state, etc.).

export const getSettings = (): Promise<Settings> => invoke<Settings>("get_settings");

export const updateSettings = (intervalMinutes: number, isActive: boolean): Promise<void> =>
  invoke<void>("update_settings", { intervalMinutes, isActive });
