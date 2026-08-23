import {
  Package,
  Boxes,
  AlertTriangle,
  Truck,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";

import { useEffect, useState } from "react";

import DashboardLayout from "../../layouts/DashboardLayouts";
import { useAuth } from "../../context/useAuth";
import { supabase } from "../../lib/supabase";

interface Product {
  id: string;
  quantity: number;
  reorder_level: number;
}

interface StockActivity {
  id: string;
  movement_type: string;
  quantity: number;
  created_at: string;
  product_name: string;
}

function ManagerDashboard() {
  const { profile } = useAuth();

  const [totalProducts, setTotalProducts] = useState(0);

  const [inventoryUnits, setInventoryUnits] = useState(0);

  const [lowStock, setLowStock] = useState(0);

  const [suppliers, setSuppliers] = useState(0);

  const [activities, setActivities] = useState<StockActivity[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      const [productsResult, suppliersResult, movementsResult] =
        await Promise.all([
          supabase.from("products").select("id, quantity, reorder_level"),

          supabase.from("suppliers").select("id", {
            count: "exact",
            head: true,
          }),

          supabase
            .from("stock_movements")
            .select(
              `
            id,
            movement_type,
            quantity,
            created_at,
            products (
              name
            )
          `,
            )
            .order("created_at", {
              ascending: false,
            })
            .limit(5),
        ]);

      if (cancelled) {
        return;
      }

      /* PRODUCTS */

      if (productsResult.error) {
        console.error("Manager products error:", productsResult.error);
      } else {
        const products = productsResult.data ?? [];

        setTotalProducts(products.length);

        setInventoryUnits(
          products.reduce(
            (total: number, product: Product) => total + product.quantity,
            0,
          ),
        );

        setLowStock(
          products.filter(
            (product: Product) => product.quantity <= product.reorder_level,
          ).length,
        );
      }

      /* SUPPLIERS */

      if (suppliersResult.error) {
        console.error("Manager suppliers error:", suppliersResult.error);
      } else {
        setSuppliers(suppliersResult.count ?? 0);
      }

      /* STOCK ACTIVITY */

      if (movementsResult.error) {
        console.error("Manager stock activity error:", movementsResult.error);
      } else {
        const movementData = movementsResult.data ?? [];

        const formattedActivities: StockActivity[] = movementData.map(
          (movement) => ({
            id: movement.id,

            movement_type: movement.movement_type,

            quantity: movement.quantity,

            created_at: movement.created_at,

            product_name: movement.products?.[0]?.name ?? "Unknown Product",
          }),
        );

        setActivities(formattedActivities);
      }

      setLoading(false);
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <div>
          <h1>Manager Dashboard</h1>

          <p>
            Welcome back, {profile?.full_name ?? "Manager"}. Here's your stock
            overview.
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Package size={22} />
          </div>

          <div>
            <span>Total Products</span>

            <strong>{loading ? "..." : totalProducts}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Boxes size={22} />
          </div>

          <div>
            <span>Inventory Units</span>

            <strong>{loading ? "..." : inventoryUnits}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <AlertTriangle size={22} />
          </div>

          <div>
            <span>Low Stock</span>

            <strong>{loading ? "..." : lowStock}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Truck size={22} />
          </div>

          <div>
            <span>Suppliers</span>

            <strong>{loading ? "..." : suppliers}</strong>
          </div>
        </div>
      </div>

      {/* INVENTORY + QUICK ACTIONS */}

      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h2>Inventory Overview</h2>

            <span>Current</span>
          </div>

          <div className="chart-placeholder">
            <div className="chart-line">Inventory Activity</div>

            <p>
              Current inventory: <strong>{inventoryUnits}</strong> units
            </p>

            <p>
              Products requiring attention: <strong>{lowStock}</strong>
            </p>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h2>Quick Actions</h2>
          </div>

          <div className="quick-actions">
            <button
              type="button"
              onClick={() => (window.location.href = "/receive-stock")}
            >
              <ArrowDownToLine size={20} />
              Receive Stock
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/issue-stock")}
            >
              <ArrowUpFromLine size={20} />
              Issue Stock
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/products")}
            >
              <Package size={20} />
              Products
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/suppliers")}
            >
              <Truck size={20} />
              Suppliers
            </button>
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITY */}

      <div className="dashboard-panel recent-panel">
        <div className="panel-header">
          <h2>Recent Stock Activity</h2>

          <button
            type="button"
            onClick={() => (window.location.href = "/transactions")}
          >
            View All
          </button>
        </div>

        {activities.length === 0 ? (
          <div className="empty-state">No stock activity yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Activity</th>
                  <th>Quantity</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.id}>
                    <td>{activity.product_name}</td>

                    <td>{activity.movement_type}</td>

                    <td>{activity.quantity}</td>

                    <td>{new Date(activity.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ManagerDashboard;
