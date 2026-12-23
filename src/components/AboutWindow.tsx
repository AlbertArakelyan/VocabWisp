import { getCurrentWindow } from "@tauri-apps/api/window";
import { Button } from "./UI/Button";
import { Card } from "./UI/Card";
import { APP_VERSION } from "../constants/app";

/**
 * Contents of the standalone "About VocabWisp" window. Rendered by its own entry
 * point (`about.html` / `src/about.tsx`), so it deliberately does not mount the
 * router, providers or layout the main window uses.
 */
const AboutWindow = () => {
  const handleCloseClick = () => {
    getCurrentWindow().close();
  };

  return (
    <div className="flex h-full flex-col bg-window p-6 text-body text-fg">
      <Card>
        <div className="flex items-center gap-3">
          <img
            src="/vocabwisp_logo_1024_square.png"
            alt="VocabWisp"
            className="h-10 rounded-button"
          />
          <span className="text-title-2">VocabWisp</span>
        </div>
        <p className="mt-3 text-fg-dim">{APP_VERSION.replace(/^v/, "")}</p>
      </Card>
      <div className="mt-auto flex justify-end pt-4">
        <Button onClick={handleCloseClick}>Close</Button>
      </div>
    </div>
  );
};

export default AboutWindow;
