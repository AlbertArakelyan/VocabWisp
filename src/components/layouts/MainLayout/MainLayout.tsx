import { Outlet, NavLink } from "react-router-dom";
import { BookOpen, Settings, Info } from "lucide-react";
import Button from "../../UI/Button/Button";
import { openAboutWindow } from "../../../services/windows/windowsService";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-base-100">
      <nav className="navbar bg-base-300 shadow-sm">
        <div className="flex-1">
          <img src="/vocabwisp_logo_1024_square.png" alt="VocabWisp" className="h-8 rounded-lg ml-4" />
        </div>
        <div className="flex-none flex items-center gap-2 pr-2">
          <ul className="menu menu-horizontal px-1 gap-1">
            <li>
              <NavLink to="/" end className={({ isActive }) => isActive ? "menu-active" : ""}><BookOpen size={18} /> Words</NavLink>
            </li>
            <li>
              <NavLink to="/settings" className={({ isActive }) => isActive ? "menu-active" : ""}><Settings size={18} /> Settings</NavLink>
            </li>
          </ul>
          <Button
            shape="circle"
            size="sm"
            variant="neutral"
            styleType="ghost"
            title="About VocabWisp"
            aria-label="About VocabWisp"
            icon={<Info size={20} />}
            onClick={() => openAboutWindow()}
          />
        </div>
      </nav>
      <main className="container mx-auto flex-1 p-4">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
