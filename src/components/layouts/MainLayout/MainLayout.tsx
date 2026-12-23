import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Settings, Info } from "lucide-react";
import { HeaderBar } from "../../UI/HeaderBar";
import { IconButton } from "../../UI/IconButton";
import { Spinner } from "../../UI/Spinner";
import { Tabs } from "../../UI/Tabs";
import DatabaseCreateModal from "../../DatabaseCreateModal/DatabaseCreateModal";
import { showToast } from "../../../lib/toast";
import { getDatabases } from "../../../services/databases/databasesService";
import { Databases } from "../../../services/databases/databasesTypes";
import { openAboutWindow } from "../../../services/windows/windowsService";
import { IMainLayoutContext } from "./types";

const NAV_ITEMS = [
  { value: "/", label: "Words", icon: BookOpen },
  { value: "/settings", label: "Settings", icon: Settings },
];

function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [databases, setDatabases] = useState<Databases | null>(null);

  const reloadDatabases = useCallback(
    () =>
      getDatabases()
        .then(setDatabases)
        .catch((err) => {
          console.error("Failed to load databases:", err);
          showToast("Failed to load databases");
        }),
    []
  );

  useEffect(() => {
    reloadDatabases();
  }, [reloadDatabases]);

  // Pages need an open database, so none is shown until there is one.
  const renderPage = () => {
    if (!databases) {
      return (
        <div className="flex justify-center p-8">
          <Spinner />
        </div>
      );
    }

    if (!databases.current) {
      return (
        <DatabaseCreateModal
          unavailableDatabase={databases.recent[0]}
          onDatabaseOpened={reloadDatabases}
        />
      );
    }

    return <Outlet context={{ databases, reloadDatabases } satisfies IMainLayoutContext} />;
  };

  return (
    <div className="flex h-full flex-col bg-window text-body text-fg">
      <HeaderBar
        start={
          <>
            <img src="/vocabwisp_logo_1024_square.png" alt="VocabWisp" className="ml-1.5 h-7 rounded-button" />
            {databases?.current && (
              <span className="ml-1.5 min-w-0 truncate text-heading" title={databases.current.path}>
                {databases.current.name}
              </span>
            )}
          </>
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
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default MainLayout;
