import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Modal from "../../../components/UI/Modal/Modal";
import Button from "../../../components/UI/Button/Button";
import Input from "../../../components/UI/Input/Input";
import { updateWord } from "../../../services/words/wordsService";
import { IWordEditModalProps } from "./types";

const WordEditModal = ({ word, onClose, onSaved }: IWordEditModalProps) => {
  const [wordText, setWordText] = useState("");
  const [meaning, setMeaning] = useState("");
  const [saving, setSaving] = useState(false);

  // Sync the form with the word being edited whenever it changes.
  useEffect(() => {
    if (word) {
      setWordText(word.word);
      setMeaning(word.meaning);
    }
  }, [word]);

  const handleSave = () => {
    if (!word || !wordText.trim() || !meaning.trim()) return;

    setSaving(true);
    updateWord(word.id, wordText.trim(), meaning.trim())
      .then(() => {
        onSaved();
        onClose();
      })
      .catch((err) => {
        console.error("Failed to update word:", err);
        toast.error("Failed to update word");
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
          <Button styleType="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={saving}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          type="text"
          label="Word"
          className="w-full"
          value={wordText}
          onChange={(e) => setWordText(e.target.value)}
        />
        <Input
          type="text"
          label="Meaning"
          className="w-full"
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
        />
      </div>
    </Modal>
  );
};

export default WordEditModal;
