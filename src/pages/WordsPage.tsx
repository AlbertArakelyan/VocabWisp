import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import { Upload } from "lucide-react";
import { Topic } from "../services/topics/topicsTypes";
import { addWord, importWords } from "../services/words/wordsService";
import { getTopics, toggleTopic } from "../services/topics/topicsService";
import MarkdownEditor from "../components/MarkdownEditor/MarkdownEditor";
import { BoxedList, Row } from "../components/UI/BoxedList";
import { Button } from "../components/UI/Button";
import { Card } from "../components/UI/Card";
import { EmptyState } from "../components/UI/EmptyState";
import { Input } from "../components/UI/Input";
import { Toggle } from "../components/UI/Toggle";
import { showToast } from "../lib/toast";

const WordsPage = () => {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [topic, setTopic] = useState("general");
  const [description, setDescription] = useState("");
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
      await addWord(
        word.trim(),
        meaning.trim(),
        topic.trim() || "general",
        description.trim()
      );
      setWord("");
      setMeaning("");
      setDescription("");
      await fetchTopics();
    } catch (err) {
      console.error("Failed to add word:", err);
      showToast("Failed to add word");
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
        showToast("Couldn't read the file. Save it as CSV UTF-8 and try again.");
        return;
      }

      const { added, duplicates, invalid } = await importWords(csv);
      const summary = [`Words added: ${added}`];
      if (duplicates > 0) summary.push(`duplicates skipped: ${duplicates}`);
      if (invalid > 0) summary.push(`rows without a word or meaning skipped: ${invalid}`);
      showToast(summary.join(", "));

      await fetchTopics();
    } catch (err) {
      console.error("Failed to import words:", err);
      showToast("Failed to upload words");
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
    <div className="space-y-6">
      <Card>
        <h2 className="mb-3 text-title-4">Add a Word</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              type="text"
              label="Word"
              placeholder="e.g. hello"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              required
            />
            <Input
              type="text"
              label="Meaning"
              placeholder="e.g. bonjour"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              required
            />
            <Input
              type="text"
              label="Topic"
              placeholder="general"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <MarkdownEditor
            label="Description (optional)"
            placeholder="e.g. example sentences with the word"
            value={description}
            onValueChange={setDescription}
          />
          <Button type="submit" variant="accent" disabled={loading}>
            {loading ? "Adding..." : "Add Word"}
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-1 text-title-4">Upload from CSV</h2>
        <p className="mb-3 text-fg-dim">
          Use the columns word, meaning, topic, description. The last two are
          optional. Words without a topic go to "general", and words you already
          have are skipped.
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
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload aria-hidden />
          {uploading ? "Uploading..." : "Upload CSV"}
        </Button>
      </Card>

      <div>
        <h2 className="mb-3 text-title-4">Topics</h2>
        {topics.length === 0 ? (
          <EmptyState
            title="No topics yet"
            description="Add a word to create your first topic."
          />
        ) : (
          <BoxedList>
            {topics.map((t) => (
              <Row
                key={t.id}
                title={
                  <Link
                    to={`/wordbook/${t.id}`}
                    className="rounded-button text-accent-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent/50"
                  >
                    {t.topic}
                  </Link>
                }
                suffix={
                  <Toggle
                    label={`Send words from ${t.topic}`}
                    checked={t.is_active}
                    onCheckedChange={() => handleToggle(t.topic)}
                  />
                }
              />
            ))}
          </BoxedList>
        )}
      </div>
    </div>
  );
};

export default WordsPage;
