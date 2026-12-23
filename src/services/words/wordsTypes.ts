export interface Word {
  id: number;
  word: string;
  meaning: string;
  topic: string;
  // Markdown. Empty when the word has none.
  description: string;
  times_shown: number;
  last_shown: string | null;
  created_at: string;
}

export interface ImportResult {
  added: number;
  duplicates: number;
  invalid: number;
}

export type SortFieldType = "word" | "meaning";
export type SortDirectionType = "asc" | "desc";

export interface IGetWordsParams {
  topicId: number;
  sortField: SortFieldType;
  sortDirection: SortDirectionType;
  search: string | null;
}
