import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Product {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  reorder_level: number;
}

interface Movement {
  id: string;
  product_id: string;
  movement_type: string;
  quantity: number;
  created_at: string;
}

function Reports() {
  const [products, setProducts] = useState<Product[]>([]);

  const [movements, setMovements] = useState<Movement[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchReports = async () => {
      const [productsResult, movementsResult] = await Promise.all([
        supabase.from("products").select("id,name,sku,quantity,reorder_level"),

        supabase
          .from("stock_movements")
          .select("id,product_id,movement_type,quantity,created_at")
          .order("created_at", {
            ascending: false,
          }),
      ]);

      if (cancelled) return;

      if (productsResult.error) {
        console.error("Products report error:", productsResult.error);
      } else {
        setProducts(productsResult.data ?? []);
      }

      if (movementsResult.error) {
        console.error("Movements report error:", movementsResult.error);
      } else {
        setMovements(movementsResult.data ?? []);
      }

      setLoading(false);
    };

    fetchReports();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">Loading reports...</div>
      </div>
    );
  }

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  const lowStock = products.filter(
    (product) =>
      product.quantity > 0 && product.quantity <= product.reorder_level,
  );

  const outOfStock = products.filter((product) => product.quantity === 0);

  const totalReceived = movements
    .filter((movement) => movement.movement_type.toUpperCase() === "RECEIPT")
    .reduce((total, movement) => total + movement.quantity, 0);

  const totalIssued = movements
    .filter((movement) => movement.movement_type.toUpperCase() === "ISSUE")
    .reduce((total, movement) => total + movement.quantity, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Reports</h1>

          <p>Stock maintenance reports and statistics.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Products</span>
          <strong>{totalProducts}</strong>
        </div>

        <div className="stat-card">
          <span>Total Stock</span>
          <strong>{totalStock}</strong>
        </div>

        <div className="stat-card">
          <span>Total Received</span>
          <strong>{totalReceived}</strong>
        </div>

        <div className="stat-card">
          <span>Total Issued</span>
          <strong>{totalIssued}</strong>
        </div>

        <div className="stat-card">
          <span>Low Stock</span>
          <strong>{lowStock.length}</strong>
        </div>

        <div className="stat-card">
          <span>Out of Stock</span>
          <strong>{outOfStock.length}</strong>
        </div>
      </div>

      <div className="content-panel">
        <h2>Low Stock Products</h2>

        {lowStock.length === 0 ? (
          <div className="empty-state">No low-stock products.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Current Stock</th>
                  <th>Reorder Level</th>
                </tr>
              </thead>

              <tbody>
                {lowStock.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>

                    <td>{product.sku}</td>

                    <td>{product.quantity}</td>

                    <td>{product.reorder_level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="content-panel">
        <h2>Recent Transactions</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Quantity</th>
              </tr>
            </thead>

            <tbody>
              {movements.slice(0, 10).map((movement) => (
                <tr key={movement.id}>
                  <td>{new Date(movement.created_at).toLocaleString()}</td>

                  <td>{movement.movement_type}</td>

                  <td>{movement.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;
