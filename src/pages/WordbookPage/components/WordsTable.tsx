import { useState, useEffect, useMemo, useCallback, Fragment, ReactNode } from "react";
import { Search, ChevronUp, ChevronDown, ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import MarkdownText from "../../../components/MarkdownText/MarkdownText";
import { Card } from "../../../components/UI/Card";
import { ConfirmationModal } from "../../../components/UI/ConfirmationModal";
import { IconButton } from "../../../components/UI/IconButton";
import { Input } from "../../../components/UI/Input";
import { Spinner } from "../../../components/UI/Spinner";
import { showToast } from "../../../lib/toast";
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
  // The word whose description is shown.
  const [expandedId, setExpandedId] = useState<number | null>(null);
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
        showToast("Failed to delete word");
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
    if (field !== sortField) return <ArrowUpDown className="size-3.5" aria-hidden />;
    return sortDirection === "asc" ? <ChevronUp className="size-3.5" aria-hidden /> : <ChevronDown className="size-3.5" aria-hidden />;
  };

  const columns = useMemo(
    () => [
      { field: "word" as const, label: "Word" },
      { field: "meaning" as const, label: "Meaning" },
    ],
    []
  );

  return (
    <>
      <Card className="flex flex-col gap-4">
        <Input
          type="text"
          placeholder="Search words..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={Search}
          aria-label="Search words"
          className="max-w-xs"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-body">
            <thead className="text-caption text-fg-dim">
              <tr className="border-b border-separator">
                {columns.map((col) => (
                  <th key={col.field} className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort(col.field)}
                      className="inline-flex items-center gap-1 rounded-button font-bold transition-colors duration-150 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50"
                    >
                      {col.label}
                      {sortIcon(col.field)}
                    </button>
                  </th>
                ))}
                <th className="px-3 py-2 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator">
              {words.map((w) => {
                const isExpanded = w.id === expandedId && w.description !== "";
                return (
                  <Fragment key={w.id}>
                    <tr className="transition-colors duration-150 hover:bg-fg/5">
                      <td className="px-3 py-1.5 font-bold">{w.word}</td>
                      <td className="px-3 py-1.5">{w.meaning}</td>
                      <td className="px-3 py-1.5">
                        <div className="flex justify-end gap-1">
                          {w.description && (
                            <IconButton
                              icon={isExpanded ? ChevronUp : ChevronDown}
                              label={isExpanded ? "Hide description" : "Show description"}
                              aria-expanded={isExpanded}
                              onClick={() => setExpandedId(isExpanded ? null : w.id)}
                            />
                          )}
                          <IconButton icon={Pencil} label="Edit word" onClick={() => setEditingWord(w)} />
                          <IconButton icon={Trash2} label="Delete word" onClick={() => setDeletingWord(w)} />
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={columns.length + 1} className="px-3 py-3">
                          <MarkdownText>{w.description}</MarkdownText>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>

          {!loading && words.length === 0 && (
            <p className="py-8 text-center text-fg-dim">
              {debouncedSearch.trim()
                ? "No words match your search."
                : "No words in this topic yet."}
            </p>
          )}

          {loading && (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          )}
        </div>
      </Card>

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
        confirmVariant="danger"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingWord(null)}
      />
    </>
  );
};

export default WordsTable;
