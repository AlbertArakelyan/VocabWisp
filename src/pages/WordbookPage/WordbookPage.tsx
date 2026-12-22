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
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/" className="link link-hover inline-flex items-center gap-1">
          <ArrowLeft size={18} />
          Back to Words page
        </Link>
        <h1 className="text-2xl font-bold truncate">{topicName}</h1>
      </div>

      <WordsTable topicId={Number(topicId)} />
    </div>
  );
};

export default WordbookPage;
