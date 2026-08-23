import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import type { ElementType } from "react";

import { useAuth } from "../../context/useAuth";

interface MenuItem {
  label: string;
  path: string;
  icon:ElementType;
}

function Sidebar() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const role = profile?.role;

  const administratorMenu: MenuItem[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Users",
      path: "/users",
      icon: Users,
    },
    {
      label: "Products",
      path: "/products",
      icon: Package,
    },
    {
      label: "Suppliers",
      path: "/suppliers",
      icon: Truck,
    },
    {
      label: "Receive Stock",
      path: "/receive-stock",
      icon: ArrowDownToLine,
    },
    {
      label: "Issue Stock",
      path: "/issue-stock",
      icon: ArrowUpFromLine,
    },
    {
      label: "Inventory",
      path: "/inventory",
      icon: Boxes,
    },
    {
      label: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      label: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  const managerMenu: MenuItem[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Products",
      path: "/products",
      icon: Package,
    },
    {
      label: "Suppliers",
      path: "/suppliers",
      icon: Truck,
    },
    {
      label: "Receive Stock",
      path: "/receive-stock",
      icon: ArrowDownToLine,
    },
    {
      label: "Issue Stock",
      path: "/issue-stock",
      icon: ArrowUpFromLine,
    },
    {
      label: "Inventory",
      path: "/inventory",
      icon: Boxes,
    },
    {
      label: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
  ];

  const storeKeeperMenu: MenuItem[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Receive Stock",
      path: "/receive-stock",
      icon: ArrowDownToLine,
    },
    {
      label: "Issue Stock",
      path: "/issue-stock",
      icon: ArrowUpFromLine,
    },
    {
      label: "Inventory",
      path: "/inventory",
      icon: Boxes,
    },
  ];

  const getMenu = () => {
    switch (role) {
      case "administrator":
        return administratorMenu;

      case "manager":
        return managerMenu;

      case "store_keeper":
        return storeKeeperMenu;

      default:
        return [];
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">📦</div>

        <div>
          <h2>Stock Builder</h2>
          <span>Stock Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="menu-title">MENU</p>

        {getMenu().map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
