import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/ReactToastify.css";
import MainLayout from "./components/layouts/MainLayout/MainLayout";
import WordsPage from "./pages/WordsPage";
import WordbookPage from "./pages/WordbookPage/WordbookPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<WordsPage />} />
          <Route path="/wordbook/:topicId" element={<WordbookPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      <ToastContainer position="bottom-right" autoClose={3500} theme="dark" />
    </BrowserRouter>
  );
}

export default App;
