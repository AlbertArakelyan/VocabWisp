import { Topic } from "../../../services/topics/topicsTypes";
import { Word } from "../../../services/words/wordsTypes";

export interface IWordsTableProps {
  topicId: number;
}

export interface ITopicEditModalProps {
  topic: Topic;
  onClose: () => void;
  // Called after a successful save so the caller can refresh its data.
  onSaved: () => void;
}

export interface IWordEditModalProps {
  // The word being edited; `null` means the modal is closed.
  word: Word | null;
  onClose: () => void;
  // Called after a successful save so the caller can refresh its data.
  onSaved: () => void;
}
