import { useState, useEffect, useMemo, useCallback, ReactNode } from "react";
import { toast } from "react-toastify";
import { Search, ChevronUp, ChevronDown, ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import Input from "../../../components/UI/Input/Input";
import Button from "../../../components/UI/Button/Button";
import ConfirmationModal from "../../../components/UI/ConfirmationModal/ConfirmationModal";
import { getWords, deleteWord } from "../../../services/words/wordsService";
import { Word, SortFieldType, SortDirectionType } from "../../../services/words/wordsTypes";
import { IWordsTableProps } from "./types";
import WordEditModal from "./WordEditModal";

const SEARCH_DEBOUNCE_MS = 300;

const WordsTable = ({ topicId }: IWordsTableProps) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortField, setSortField] = useState<SortFieldType>("word");
  const [sortDirection, setSortDirection] = useState<SortDirectionType>("asc");
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [deletingWord, setDeletingWord] = useState<Word | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce the search input so keystrokes don't spam the IPC layer.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  // Sort/search are sent as a single `params` object, modelled like an API query.
  // Extracted so edit/delete can refetch after a mutation.
  const fetchWords = useCallback(() => {
    setLoading(true);
    return getWords({
      topicId,
      sortField,
      sortDirection,
      search: debouncedSearch.trim() || null,
    })
      .then(setWords)
      .catch((err) => {
        console.error("Failed to fetch words:", err);
        setWords([]);
      })
      .finally(() => setLoading(false));
  }, [topicId, sortField, sortDirection, debouncedSearch]);

  // Refetch whenever the topic, sorting, or (debounced) search changes.
  useEffect(() => {
    fetchWords();
  }, [fetchWords]);

  const handleDelete = () => {
    if (!deletingWord) return;

    setDeleting(true);
    deleteWord(deletingWord.id)
      .then(() => {
        setDeletingWord(null);
        return fetchWords();
      })
      .catch((err) => {
        console.error("Failed to delete word:", err);
        toast.error("Failed to delete word");
      })
      .finally(() => setDeleting(false));
  };

  const toggleSort = (field: SortFieldType) => {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortIcon = (field: SortFieldType): ReactNode => {
    if (field !== sortField) return <ArrowUpDown size={14} className="opacity-40" />;
    return sortDirection === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const columns = useMemo(
    () => [
      { field: "word" as const, label: "Word" },
      { field: "meaning" as const, label: "Meaning" },
    ],
    []
  );

  return (
    <div className="card bg-base-200 shadow-sm">
      <div className="card-body gap-4">
        <Input
          type="text"
          placeholder="Search words..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={16} className="opacity-60" />}
          iconPosition="left"
          className="w-full pl-9"
          wrapperClassName="max-w-xs"
        />

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.field}>
                    <button
                      type="button"
                      onClick={() => toggleSort(col.field)}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-primary-content"
                    >
                      {col.label}
                      {sortIcon(col.field)}
                    </button>
                  </th>
                ))}
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {words.map((w) => (
                <tr key={w.id} className="hover:bg-base-300">
                  <td className="font-medium">{w.word}</td>
                  <td>{w.meaning}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        size="sm"
                        styleType="ghost"
                        shape="square"
                        className="text-primary-content"
                        aria-label="Edit word"
                        icon={<Pencil size={16} />}
                        onClick={() => setEditingWord(w)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        styleType="ghost"
                        shape="square"
                        variant="error"
                        className="text-error-content"
                        aria-label="Delete word"
                        icon={<Trash2 size={16} />}
                        onClick={() => setDeletingWord(w)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && words.length === 0 && (
            <p className="text-base-content/60 py-8 text-center">
              {debouncedSearch.trim()
                ? "No words match your search."
                : "No words in this topic yet."}
            </p>
          )}

          {loading && (
            <p className="text-base-content/60 py-8 text-center">Loading...</p>
          )}
        </div>

        <WordEditModal
          word={editingWord}
          onClose={() => setEditingWord(null)}
          onSaved={fetchWords}
        />

        <ConfirmationModal
          isOpen={deletingWord !== null}
          title="Delete word"
          message={`Delete "${deletingWord?.word ?? ""}"? This can't be undone.`}
          confirmLabel="Delete"
          confirmVariant="error"
          isLoading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeletingWord(null)}
        />
      </div>
    </div>
  );
};

export default WordsTable;
