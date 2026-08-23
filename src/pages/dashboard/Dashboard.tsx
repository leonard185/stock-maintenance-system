import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

import AdministratorDashboard from "./AdminDashboard";
import ManagerDashboard from "./ManagerDashboard";
import StoreKeeperDashboard from "./StoreKeeperDashboard";

function Dashboard() {
  const { profile, loading } = useAuth();

  if (loading) {
    return <div className="dashboard-loading">Loading Stock Builder...</div>;
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  switch (profile.role) {
    case "administrator":
      return <AdministratorDashboard />;

    case "manager":
      return <ManagerDashboard />;

    case "store_keeper":
      return <StoreKeeperDashboard />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default Dashboard;
