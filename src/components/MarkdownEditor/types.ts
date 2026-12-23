export interface IMarkdownEditorProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}
