
import {
  LayoutDashboard,
  FolderKanban,
  FileSearch,
  Target,
  Brain,
  History,
  Settings,
  LogOut,
  ChevronLeft,
} from "lucide-react";

import BrandLogo from "../BrandLogo";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Projects", icon: FolderKanban },
  { name: "Job Analyzer", icon: FileSearch },
  { name: "Match Results", icon: Target },
  { name: "Skill Gap Analysis", icon: Brain },
  { name: "Analysis History", icon: History },
];

function Sidebar({ activePage, setActivePage, onLogout }) {
  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <BrandLogo />

        <button className="sidebar-collapse" title="Collapse sidebar">
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="sidebar-section-label">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-section-label">
          PREFERENCES
        </div>

        <button
          className={`sidebar-link ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-divider" />

        <div className="sidebar-user">
          <div className="user-avatar">U</div>

          <div className="account-info">
            <strong>My Account</strong>
            <span>ProjectMatch User</span>
          </div>

          <button
            className="logout-link"
            onClick={onLogout}
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
