import { useEffect, useState } from "react";
import { Package, Plus, Search } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/useAuth";
import type { FormEvent } from "react";


interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  category: string | null;
  unit: string;
  quantity: number;
  reorder_level: number;
}

function Products() {
  const { profile } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("pcs");
  const [reorderLevel, setReorderLevel] = useState("10");

  const loadProducts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Products error:", error);
      setLoading(false);
      return;
    }

    setProducts(data ?? []);
    setLoading(false);
  };

useEffect(() => {
  let cancelled = false;

  const fetchProducts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (cancelled) return;

    if (error) {
      console.error("Products error:", error);
      setLoading(false);
      return;
    }

    setProducts(data ?? []);
    setLoading(false);
  };

  fetchProducts();

  return () => {
    cancelled = true;
  };
}, []);

  const addProduct = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !sku.trim()) {
      alert("Product name and SKU are required.");
      return;
    }

    const { error } = await supabase.from("products").insert({
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim() || null,
      unit,
      reorder_level: Number(reorderLevel) || 10,
      quantity: 0,
    });

    if (error) {
      console.error("Add product error:", error);
      alert(error.message);
      return;
    }

    setName("");
    setSku("");
    setCategory("");
    setUnit("pcs");
    setReorderLevel("10");
    setShowForm(false);

    await loadProducts();
  };

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(searchText) ||
      product.sku.toLowerCase().includes(searchText) ||
      (product.category ?? "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  const canManageProducts =
    profile?.role === "administrator" ||
    profile?.role === "manager";

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>
            Manage products and monitor stock levels.
          </p>
        </div>

        {canManageProducts && (
          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} />
            Add Product
          </button>
        )}
      </div>

      {showForm && (
        <div className="form-panel">
          <div className="panel-header">
            <h2>Add Product</h2>

            <button
              className="close-button"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>
          </div>

          <form onSubmit={addProduct}>

            <div className="form-grid">

              <div className="form-group">
                <label>Product Name</label>

                <input
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  placeholder="Enter product name"
                />
              </div>

              <div className="form-group">
                <label>SKU</label>

                <input
                  value={sku}
                  onChange={(e) =>
                    setSku(e.target.value)
                  }
                  placeholder="e.g. P001"
                />
              </div>

              <div className="form-group">
                <label>Category</label>

                <input
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                  placeholder="e.g. Electronics"
                />
              </div>

              <div className="form-group">
                <label>Unit</label>

                <select
                  value={unit}
                  onChange={(e) =>
                    setUnit(e.target.value)
                  }
                >
                  <option value="pcs">Pieces</option>
                  <option value="boxes">Boxes</option>
                  <option value="kg">Kilograms</option>
                  <option value="litres">Litres</option>
                  <option value="packs">Packs</option>
                </select>
              </div>

              <div className="form-group">
                <label>Reorder Level</label>

                <input
                  type="number"
                  min="0"
                  value={reorderLevel}
                  onChange={(e) =>
                    setReorderLevel(e.target.value)
                  }
                />
              </div>

            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
              >
                Save Product
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="content-panel">

        <div className="table-toolbar">

          <div className="search-box">
            <Search size={18} />

            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <span>
            {products.length} products
          </span>

        </div>

        {loading ? (
          <div className="empty-state">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <Package size={35} />

            <h3>No products found</h3>

            <p>
              Add your first product to get started.
            </p>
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
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {

                  const status =
                    product.quantity === 0
                      ? "Out of Stock"
                      : product.quantity <=
                          product.reorder_level
                        ? "Low Stock"
                        : "In Stock";

                  return (
                    <tr key={product.id}>

                      <td>
                        <strong>
                          {product.sku}
                        </strong>
                      </td>

                      <td>{product.name}</td>

                      <td>
                        {product.category || "—"}
                      </td>

                      <td>
                        {product.quantity}
                      </td>

                      <td>
                        {product.unit}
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

export default Products;