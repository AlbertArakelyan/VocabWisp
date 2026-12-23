import { invoke } from "@tauri-apps/api/core";
import { Word, IGetWordsParams, ImportResult } from "./wordsTypes";

// Thin IPC wrappers — no try/catch here. Callers handle .then/.catch so they
// can decide how to surface errors (toast, console, state, etc.).

export const getWords = (params: IGetWordsParams): Promise<Word[]> =>
  invoke<Word[]>("get_words", { params });

export const addWord = (
  word: string,
  meaning: string,
  topic: string,
  description: string
): Promise<void> => invoke<void>("add_word", { word, meaning, topic, description });

export const importWords = (csv: string): Promise<ImportResult> =>
  invoke<ImportResult>("import_words", { csv });

export const updateWord = (
  id: number,
  word: string,
  meaning: string,
  description: string
): Promise<void> => invoke<void>("update_word", { id, word, meaning, description });

export const deleteWord = (id: number): Promise<void> =>
  invoke<void>("delete_word", { id });
