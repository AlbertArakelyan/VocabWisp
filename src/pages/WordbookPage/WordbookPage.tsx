import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { ConfirmationModal } from "../../components/UI/ConfirmationModal";
import { IconButton } from "../../components/UI/IconButton";
import { showToast } from "../../lib/toast";
import { deleteTopic, getTopics } from "../../services/topics/topicsService";
import { Topic } from "../../services/topics/topicsTypes";
import TopicEditModal from "./components/TopicEditModal";
import WordsTable from "./components/WordsTable";

const WordbookPage = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Extracted so that renaming can refetch.
  const fetchTopic = useCallback(() => {
    getTopics()
      .then((topics) => {
        const match = topics.find((t) => String(t.id) === topicId);
        setTopic(match ?? null);
      })
      .catch((err) => console.error("Failed to fetch topics:", err));
  }, [topicId]);

  useEffect(() => {
    fetchTopic();
  }, [fetchTopic]);

  const handleDelete = () => {
    if (!topic) return;

    setDeleting(true);
    deleteTopic(topic.id)
      .then(() => {
        showToast("Topic deleted");
        // Replaced, so that going back doesn't lead to the deleted topic.
        navigate("/", { replace: true });
      })
      .catch((err) => {
        console.error("Failed to delete topic:", err);
        showToast("Failed to delete topic");
      })
      .finally(() => setDeleting(false));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex shrink-0 items-center gap-1 rounded-button text-accent-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50">
          <ArrowLeft className="size-4" aria-hidden />
          Back to Words page
        </Link>
        {topic && (
          <div className="flex min-w-0 items-center gap-1">
            <h1 className="mr-1 truncate text-title-2">{topic.topic}</h1>
            <IconButton icon={Pencil} label="Edit topic" onClick={() => setIsEditing(true)} />
            <IconButton
              icon={Trash2}
              label="Delete topic"
              onClick={() => setIsConfirmingDelete(true)}
            />
          </div>
        )}
      </div>

      <WordsTable topicId={Number(topicId)} />

      {topic && isEditing && (
        <TopicEditModal
          topic={topic}
          onClose={() => setIsEditing(false)}
          onSaved={fetchTopic}
        />
      )}

      <ConfirmationModal
        isOpen={isConfirmingDelete}
        title="Delete topic"
        message={`Delete "${topic?.topic ?? ""}" and all the words in it? This can't be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmingDelete(false)}
      />
    </div>
  );
};

export default WordbookPage;
