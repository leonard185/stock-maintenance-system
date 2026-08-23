import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string | null;
  quantity: number;
  reorder_level: number;
  unit: string;
}

function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadInventory = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id,name,sku,category,quantity,reorder_level,unit"
        )
        .order("name");

      if (cancelled) return;

      if (error) {
        console.error(error);
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    };

    loadInventory();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p>
            View current stock levels.
          </p>
        </div>
      </div>

      <div className="content-panel">

        {loading ? (
          <div className="empty-state">
            Loading inventory...
          </div>
        ) : (
          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Unit</th>
                  <th>Reorder Level</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {products.map((product) => {

                  const status =
                    product.quantity === 0
                      ? "Out of Stock"
                      : product.quantity <=
                          product.reorder_level
                        ? "Low Stock"
                        : "In Stock";

                  return (
                    <tr key={product.id}>

                      <td>{product.sku}</td>

                      <td>
                        <strong>
                          {product.name}
                        </strong>
                      </td>

                      <td>
                        {product.category || "—"}
                      </td>

                      <td>
                        {product.quantity}
                      </td>

                      <td>{product.unit}</td>

                      <td>
                        {product.reorder_level}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >
                          {status}
                        </span>
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </div>
    </div>
  );
}

export default Inventory;