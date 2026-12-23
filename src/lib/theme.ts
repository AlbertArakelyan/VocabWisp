// Dark is the default. Light mode is <html data-theme="light">, see assets/theme.css.

const STORAGE_KEY = "theme";

export type ThemeType = "dark" | "light";

export const getTheme = (): ThemeType =>
  localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";

const applyTheme = () => {
  if (getTheme() === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
};

export const setTheme = (theme: ThemeType) => {
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme();
};

/** Applies the saved theme, and follows changes made in the app's other window. */
export const initTheme = () => {
  applyTheme();
  window.addEventListener("storage", applyTheme);
};
