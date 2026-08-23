import {
  Boxes,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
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

interface StockMovement {
  id: string;
  movement_type: string;
  quantity: number;
  created_at: string;
  product_name: string;
}

function StoreKeeperDashboard() {
  const { profile } = useAuth();

  const [inventoryUnits, setInventoryUnits] = useState(0);

  const [lowStock, setLowStock] = useState(0);

  const [receivedToday, setReceivedToday] = useState(0);

  const [issuedToday, setIssuedToday] = useState(0);

  const [todayActivities, setTodayActivities] = useState<StockMovement[]>([]);

  const [recentTransactions, setRecentTransactions] = useState<StockMovement[]>(
    [],
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      const [productsResult, movementsResult] = await Promise.all([
        supabase.from("products").select("id, quantity, reorder_level"),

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
          }),
      ]);

      if (cancelled) {
        return;
      }

      /*
       * PRODUCTS
       */

      if (productsResult.error) {
        console.error("Store Keeper products error:", productsResult.error);
      } else {
        const products = productsResult.data ?? [];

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

      /*
       * STOCK MOVEMENTS
       */

      if (movementsResult.error) {
        console.error("Store Keeper movements error:", movementsResult.error);
      } else {
        const movementData = movementsResult.data ?? [];

        const formattedMovements: StockMovement[] = movementData.map(
          (movement) => ({
            id: movement.id,

            movement_type: movement.movement_type,

            quantity: movement.quantity,

            created_at: movement.created_at,

            product_name:
  movement.products?.[0]?.name ??
  "Unknown Product",
          }),
        );

        /*
         * TODAY
         */

        const now = new Date();

        const startOfToday = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
        );

        const endOfToday = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1,
        );

        const todayMovements = formattedMovements.filter((movement) => {
          const date = new Date(movement.created_at);

          return date >= startOfToday && date < endOfToday;
        });

        setTodayActivities(todayMovements);

        /*
         * RECEIVED TODAY
         */

        const received = todayMovements
          .filter(
            (movement) => movement.movement_type.toUpperCase() === "RECEIPT",
          )
          .reduce((total, movement) => total + movement.quantity, 0);

        /*
         * ISSUED TODAY
         */

        const issued = todayMovements
          .filter(
            (movement) => movement.movement_type.toUpperCase() === "ISSUE",
          )
          .reduce((total, movement) => total + movement.quantity, 0);

        setReceivedToday(received);

        setIssuedToday(issued);

        /*
         * RECENT
         */

        setRecentTransactions(formattedMovements.slice(0, 10));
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
      {/* HEADER */}

      <div className="dashboard-header">
        <div>
          <h1>Store Keeper Dashboard</h1>

          <p>
            Welcome back, {profile?.full_name ?? "Store Keeper"}. Manage your
            daily stock operations.
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="stats-grid">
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
            <ArrowDownToLine size={22} />
          </div>

          <div>
            <span>Received Today</span>

            <strong>{loading ? "..." : receivedToday}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <ArrowUpFromLine size={22} />
          </div>

          <div>
            <span>Issued Today</span>

            <strong>{loading ? "..." : issuedToday}</strong>
          </div>
        </div>
      </div>

      {/* ACTIVITY + QUICK ACTIONS */}

      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h2>Today's Activity</h2>
          </div>

          {todayActivities.length === 0 ? (
            <div className="empty-state">No stock activity today.</div>
          ) : (
            <div className="activity-list">
              {todayActivities.slice(0, 8).map((activity) => {
                const isReceipt =
                  activity.movement_type.toUpperCase() === "RECEIPT";

                return (
                  <div className="activity-item" key={activity.id}>
                    {isReceipt ? (
                      <ArrowDownToLine size={20} />
                    ) : (
                      <ArrowUpFromLine size={20} />
                    )}

                    <div>
                      <strong>
                        {isReceipt ? "Stock Received" : "Stock Issued"}
                      </strong>

                      <span>
                        {activity.product_name} — {activity.quantity} units
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              onClick={() => (window.location.href = "/inventory")}
            >
              <Boxes size={20} />
              View Inventory
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/products")}
            >
              <Package size={20} />
              View Products
            </button>
          </div>
        </div>
      </div>

      {/* RECENT TRANSACTIONS */}

      <div className="dashboard-panel recent-panel">
        <div className="panel-header">
          <h2>Recent Transactions</h2>

          <button
            type="button"
            onClick={() => (window.location.href = "/transactions")}
          >
            View All
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="empty-state">No transactions yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.product_name}</td>

                    <td>{transaction.movement_type}</td>

                    <td>{transaction.quantity}</td>

                    <td>{new Date(transaction.created_at).toLocaleString()}</td>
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

export default StoreKeeperDashboard;
