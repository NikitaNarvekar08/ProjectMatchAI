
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
import { memo } from "react";
import BrandLogo from "../BrandLogo";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Projects", icon: FolderKanban },
  { name: "Job Analyzer", icon: FileSearch },
  { name: "Match Results", icon: Target },
  { name: "Skill Gap Analysis", icon: Brain },
  { name: "Analysis History", icon: History },
];

function Sidebar({ activePage, setActivePage, onLogout, user }) {
  return (
    <aside className="dashboard-sidebar">

      {/* Brand */}
      <div className="sidebar-brand">
        <BrandLogo />

        <button
          className="sidebar-collapse"
          type="button"
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      {/* Workspace Navigation */}
      <div className="sidebar-section-label">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
              aria-current={
                activePage === item.name ? "page" : undefined
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="sidebar-bottom">

        {/* Preferences */}
        <div className="sidebar-section-label">
          PREFERENCES
        </div>

        <button
          type="button"
          className={`sidebar-link ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
          aria-current={
            activePage === "Settings" ? "page" : undefined
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-divider" />

        {/* User Account */}
        <div className="sidebar-user">

          {/* Account Details */}
          <div className="sidebar-user-profile">

            <div className="user-avatar">
              {(user?.email?.[0] || "U").toUpperCase()}
            </div>

            <div className="account-info">
              <strong>My Account</strong>

              <span>
                {user?.email || "ProjectMatch User"}
              </span>
            </div>

          </div>

          {/* Logout Button */}
          <button
            type="button"
            className="logout-link"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>

        </div>

      </div>

    </aside>
  );
}

export default memo(Sidebar);
