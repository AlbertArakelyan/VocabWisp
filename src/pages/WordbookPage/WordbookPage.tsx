import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getTopics } from "../../services/topics/topicsService";
import WordsTable from "./components/WordsTable";

const WordbookPage = () => {
  const { topicId } = useParams();
  const [topicName, setTopicName] = useState("");

  useEffect(() => {
    getTopics()
      .then((topics) => {
        const match = topics.find((t) => String(t.id) === topicId);
        setTopicName(match?.topic ?? "");
      })
      .catch((err) => console.error("Failed to fetch topics:", err));
  }, [topicId]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex shrink-0 items-center gap-1 rounded-button text-accent-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50">
          <ArrowLeft className="size-4" aria-hidden />
          Back to Words page
        </Link>
        <h1 className="truncate text-title-2">{topicName}</h1>
      </div>

      <WordsTable topicId={Number(topicId)} />
    </div>
  );
};

export default WordbookPage;
