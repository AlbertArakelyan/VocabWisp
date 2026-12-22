import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

const ABOUT_WINDOW_LABEL = "about";

/**
 * Opens the "About VocabWisp" window, or focuses it when it is already open —
 * Tauri rejects creating a second window with the same label.
 */
export const openAboutWindow = async () => {
  const existingWindow = await WebviewWindow.getByLabel(ABOUT_WINDOW_LABEL);

  if (existingWindow) {
    return existingWindow.setFocus();
  }

  new WebviewWindow(ABOUT_WINDOW_LABEL, {
    url: "about.html",
    title: "About VocabWisp",
    width: 360,
    height: 260,
    resizable: false,
    center: true,
  });
};
