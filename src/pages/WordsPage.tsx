import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Upload } from "lucide-react";
import { Topic } from "../services/topics/topicsTypes";
import { addWord, importWords } from "../services/words/wordsService";
import { getTopics, toggleTopic } from "../services/topics/topicsService";
import Button from "../components/UI/Button/Button";
import Input from "../components/UI/Input/Input";
import Toggle from "../components/UI/Toggle/Toggle";

const WordsPage = () => {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [topic, setTopic] = useState("general");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchTopics = async () => {
    try {
      const result = await getTopics();
      setTopics(result);
    } catch (err) {
      console.error("Failed to fetch topics:", err);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !meaning.trim()) return;

    setLoading(true);
    try {
      await addWord(word.trim(), meaning.trim(), topic.trim() || "general");
      setWord("");
      setMeaning("");
      await fetchTopics();
    } catch (err) {
      console.error("Failed to add word:", err);
      toast.error("Failed to add word");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const bytes = await file.arrayBuffer();
      let csv: string;
      try {
        // `fatal` rejects other encodings instead of saving garbled words.
        csv = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        toast.error("Couldn't read the file. Save it as CSV UTF-8 and try again.");
        return;
      }

      const { added, duplicates, invalid } = await importWords(csv);
      const summary = [`Words added: ${added}`];
      if (duplicates > 0) summary.push(`duplicates skipped: ${duplicates}`);
      if (invalid > 0) summary.push(`rows without a word or meaning skipped: ${invalid}`);
      toast(summary.join(", "), { type: added > 0 ? "success" : "info" });

      await fetchTopics();
    } catch (err) {
      console.error("Failed to import words:", err);
      toast.error("Failed to upload words");
    } finally {
      // Lets the same file be picked again.
      input.value = "";
      setUploading(false);
    }
  };

  const handleToggle = async (topicName: string) => {
    try {
      await toggleTopic(topicName);
      setTopics((prev) =>
        prev.map((t) =>
          t.topic === topicName ? { ...t, is_active: !t.is_active } : t
        )
      );
    } catch (err) {
      console.error("Failed to toggle topic:", err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="card bg-base-200 shadow-sm">
        <div className="card-body">
          <h2 className="card-title">Add a Word</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input
                type="text"
                label="Word"
                placeholder="e.g. hello"
                className="w-full"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                required
              />
              <Input
                type="text"
                label="Meaning"
                placeholder="e.g. bonjour"
                className="w-full"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                required
              />
              <Input
                type="text"
                label="Topic"
                placeholder="general"
                className="w-full"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Word"}
            </Button>
          </form>
        </div>
      </div>

      <div className="card bg-base-200 shadow-sm">
        <div className="card-body">
          <h2 className="card-title">Upload from CSV</h2>
          <p className="text-base-content/60">
            Use the columns word, meaning, topic. Words without a topic go to
            "general", and words you already have are skipped.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            aria-label="CSV file"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            className="self-start"
            icon={<Upload size={18} />}
            isLoading={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Uploading..." : "Upload CSV"}
          </Button>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Topics</h2>
        {topics.length === 0 ? (
          <p className="text-base-content/60">
            No topics yet. Add a word to create your first topic.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {topics.map((t) => (
              <div key={t.id} className="card bg-base-200 shadow-sm">
                <div className="card-body flex-row items-center justify-between p-4">
                  <Link
                    to={`/wordbook/${t.id}`}
                    className="link text-primary-content font-medium truncate"
                  >
                    {t.topic}
                  </Link>
                  <Toggle
                    checked={t.is_active}
                    onChange={() => handleToggle(t.topic)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WordsPage;
