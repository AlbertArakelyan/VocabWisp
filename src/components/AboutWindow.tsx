import { getCurrentWindow } from "@tauri-apps/api/window";
import Button from "./UI/Button/Button";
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
    <div className="flex h-screen flex-col bg-base-100 p-6">
      <div className="rounded-box bg-base-200 p-5">
        <div className="flex items-center gap-3">
          <img
            src="/vocabwisp_logo_1024_square.png"
            alt="VocabWisp"
            className="h-10 rounded-lg"
          />
          <span className="text-2xl font-bold">VocabWisp</span>
        </div>
        <p className="mt-3 text-sm opacity-70">{APP_VERSION.replace(/^v/, "")}</p>
      </div>
      <div className="mt-auto flex justify-end pt-4">
        <Button size="sm" variant="neutral" styleType="outline" onClick={handleCloseClick}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default AboutWindow;
