import { BrowserRouter, Routes, Route } from "react-router-dom";
import Toaster from "./components/Toaster";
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
      <Toaster />
    </BrowserRouter>
  );
}

export default App;
