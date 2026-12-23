import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { IMarkdownTextProps } from "./types";

// Links are left out because clicking one would replace the app with the page,
// and images because they would be loaded from the internet.
const ALLOWED_ELEMENTS = ["p", "br", "strong", "em", "ul", "ol", "li"];

const MarkdownText = ({ children }: IMarkdownTextProps) => {
  return (
    <div className="space-y-2 break-words select-text [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown
        remarkPlugins={[remarkBreaks]}
        allowedElements={ALLOWED_ELEMENTS}
        unwrapDisallowed
      >
        {children}
      </Markdown>
    </div>
  );
};

export default MarkdownText;
