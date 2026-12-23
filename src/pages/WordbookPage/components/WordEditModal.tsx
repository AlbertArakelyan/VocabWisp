import { useState, useEffect } from "react";
import MarkdownEditor from "../../../components/MarkdownEditor/MarkdownEditor";
import { Button } from "../../../components/UI/Button";
import { Input } from "../../../components/UI/Input";
import { Modal } from "../../../components/UI/Modal";
import { showToast } from "../../../lib/toast";
import { updateWord } from "../../../services/words/wordsService";
import { IWordEditModalProps } from "./types";

const WordEditModal = ({ word, onClose, onSaved }: IWordEditModalProps) => {
  const [wordText, setWordText] = useState("");
  const [meaning, setMeaning] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Sync the form with the word being edited whenever it changes.
  useEffect(() => {
    if (word) {
      setWordText(word.word);
      setMeaning(word.meaning);
      setDescription(word.description);
    }
  }, [word]);

  const handleSave = () => {
    if (!word || !wordText.trim() || !meaning.trim()) return;

    setSaving(true);
    updateWord(word.id, wordText.trim(), meaning.trim(), description.trim())
      .then(() => {
        onSaved();
        onClose();
      })
      .catch((err) => {
        console.error("Failed to update word:", err);
        showToast("Failed to update word");
      })
      .finally(() => setSaving(false));
  };

  return (
    <Modal
      isOpen={word !== null}
      onClose={onClose}
      title="Edit Word"
      actions={
        <>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="accent" onClick={handleSave} disabled={saving}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          type="text"
          label="Word"
          value={wordText}
          onChange={(e) => setWordText(e.target.value)}
        />
        <Input
          type="text"
          label="Meaning"
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
        />
        <MarkdownEditor
          label="Description (optional)"
          value={description}
          onValueChange={setDescription}
        />
      </div>
    </Modal>
  );
};

export default WordEditModal;
