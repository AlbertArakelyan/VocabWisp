import { invoke } from "@tauri-apps/api/core";
import { Topic } from "./topicsTypes";

// Thin IPC wrappers — no try/catch here. Callers handle .then/.catch so they
// can decide how to surface errors (toast, console, state, etc.).

export const getTopics = (): Promise<Topic[]> => invoke<Topic[]>("get_topics");

export const toggleTopic = (topic: string): Promise<boolean> =>
  invoke<boolean>("toggle_topic", { topic });

export const renameTopic = (id: number, topic: string): Promise<void> =>
  invoke<void>("rename_topic", { id, topic });

// Also deletes the topic's words.
export const deleteTopic = (id: number): Promise<void> =>
  invoke<void>("delete_topic", { id });
