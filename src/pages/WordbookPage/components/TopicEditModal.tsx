import { useId, useState, FormEvent } from "react";
import { Button } from "../../../components/UI/Button";
import { Input } from "../../../components/UI/Input";
import { Modal } from "../../../components/UI/Modal";
import { showToast } from "../../../lib/toast";
import { renameTopic } from "../../../services/topics/topicsService";
import { ITopicEditModalProps } from "./types";

// Render it only while open, so the form starts with the current name.
const TopicEditModal = ({ topic, onClose, onSaved }: ITopicEditModalProps) => {
  const formId = useId();
  const [name, setName] = useState(topic.topic);
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;

    setSaving(true);
    renameTopic(topic.id, name.trim())
      .then(() => {
        onSaved();
        onClose();
      })
      .catch((err) => {
        console.error("Failed to rename topic:", err);
        showToast(String(err));
      })
      .finally(() => setSaving(false));
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Edit Topic"
      actions={
        <>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="accent"
            disabled={!name.trim() || saving}
          >
            Save
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit}>
        <Input
          type="text"
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </form>
    </Modal>
  );
};

export default TopicEditModal;
