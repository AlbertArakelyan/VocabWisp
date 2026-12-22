import React from "react";
import ReactDOM from "react-dom/client";
import AboutWindow from "./components/AboutWindow";
import "./index.css";

window.addEventListener("contextmenu", (e) => e.preventDefault());

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AboutWindow />
  </React.StrictMode>,
);
