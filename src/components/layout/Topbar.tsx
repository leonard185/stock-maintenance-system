import { Bell, Search, ChevronDown } from "lucide-react";

import { useAuth } from "../../context/useAuth";

function Topbar() {
  const { profile } = useAuth();

  const roleName =
    profile?.role === "store_keeper"
      ? "Store Keeper"
      : profile?.role
        ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
        : "";

  const firstLetter = profile?.full_name?.charAt(0).toUpperCase() || "U";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="search-box">
          <Search size={18} />

          <input type="text" placeholder="Search..." />
        </div>
      </div>

      <div className="topbar-right">
        <button className="notification-button">
          <Bell size={20} />

          <span className="notification-dot" />
        </button>

        <div className="user-menu">
          <div className="user-avatar">{firstLetter}</div>

          <div className="user-info">
            <strong>{profile?.full_name || "User"}</strong>

            <span>{roleName}</span>
          </div>

          <ChevronDown size={17} />
        </div>
      </div>
    </header>
  );
}

export default Topbar;
