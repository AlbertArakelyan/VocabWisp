import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Settings, Info } from "lucide-react";
import { HeaderBar } from "../../UI/HeaderBar";
import { IconButton } from "../../UI/IconButton";
import { Tabs } from "../../UI/Tabs";
import { openAboutWindow } from "../../../services/windows/windowsService";

const NAV_ITEMS = [
  { value: "/", label: "Words", icon: BookOpen },
  { value: "/settings", label: "Settings", icon: Settings },
];

function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col bg-window text-body text-fg">
      <HeaderBar
        start={
          <img src="/vocabwisp_logo_1024_square.png" alt="VocabWisp" className="ml-1.5 h-7 rounded-button" />
        }
        end={
          <>
            {/* A wordbook is opened from Words, so Words stays active there. */}
            <Tabs
              label="Pages"
              items={NAV_ITEMS}
              value={pathname === "/settings" ? "/settings" : "/"}
              onValueChange={(path) => navigate(path)}
            />
            <IconButton icon={Info} label="About VocabWisp" onClick={() => openAboutWindow()} />
          </>
        }
      />
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="container mx-auto p-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default MainLayout;
