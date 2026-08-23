import {
  Package,
  Boxes,
  AlertTriangle,
  Users,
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

interface Transaction {
  id: string;
  movement_type: string;
  quantity: number;
  created_at: string;
  product_name: string;
}

function AdministratorDashboard() {
  const { profile } = useAuth();

  const [totalProducts, setTotalProducts] = useState(0);

  const [totalInventory, setTotalInventory] = useState(0);

  const [lowStock, setLowStock] = useState(0);

  const [systemUsers, setSystemUsers] = useState(0);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      const [productsResult, usersResult, movementsResult] = await Promise.all([
        supabase.from("products").select("id, quantity, reorder_level"),

        supabase.from("profiles").select("id", {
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

      if (productsResult.error) {
        console.error("Dashboard products error:", productsResult.error);
      } else {
        const products = productsResult.data ?? [];

        setTotalProducts(products.length);

        setTotalInventory(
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

      if (usersResult.error) {
        console.error("Dashboard users error:", usersResult.error);
      } else {
        setSystemUsers(usersResult.count ?? 0);
      }

      if (movementsResult.error) {
        console.error("Dashboard transactions error:", movementsResult.error);
      } else {
        const transactionData = movementsResult.data ?? [];

        const formattedTransactions: Transaction[] = transactionData.map(
          (transaction) => ({
            id: transaction.id,

            movement_type: transaction.movement_type,

            quantity: transaction.quantity,

            created_at: transaction.created_at,

            product_name: transaction.products?.[0]?.name ?? "Unknown Product",
          }),
        );

        setTransactions(formattedTransactions);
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
          <h1>Administrator Dashboard</h1>

          <p>
            Welcome back, {profile?.full_name ?? "Administrator"}. Here's what's
            happening with your stock.
          </p>
        </div>
      </div>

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
            <span>Total Inventory</span>

            <strong>{loading ? "..." : totalInventory}</strong>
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
            <Users size={22} />
          </div>

          <div>
            <span>System Users</span>

            <strong>{loading ? "..." : systemUsers}</strong>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h2>Stock Overview</h2>

            <span>Current</span>
          </div>

          <div className="chart-placeholder">
            <div className="chart-line">Stock Activity</div>

            <p>
              Total inventory: <strong>{totalInventory}</strong> units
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
              Add Product
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/users")}
            >
              <Users size={20} />
              Manage Users
            </button>
          </div>
        </div>
      </div>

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

        {transactions.length === 0 ? (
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
                {transactions.map((transaction) => (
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

export default AdministratorDashboard;
