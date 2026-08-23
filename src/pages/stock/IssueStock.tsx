import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase";

interface Product {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unit: string;
}

function IssueStock() {
  const [products, setProducts] = useState<Product[]>([]);

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [issuedTo, setIssuedTo] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,sku,quantity,unit")
        .order("name");

      if (cancelled) return;

      if (error) {
        console.error(error);
      } else {
        setProducts(data ?? []);
      }

      setLoadingProducts(false);
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const issueStock = async (e: FormEvent) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (!productId) {
      alert("Select a product.");
      return;
    }

    if (!issuedTo.trim()) {
      alert("Enter who the stock is issued to.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      alert("Enter a valid quantity.");
      return;
    }

    const product = products.find((item) => item.id === productId);

    if (!product) {
      alert("Product not found.");
      return;
    }

    if (amount > product.quantity) {
      alert(`Insufficient stock. Available: ${product.quantity}`);
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("You are not logged in.");
        return;
      }

      const newQuantity = product.quantity - amount;

      const { data: issue, error: issueError } = await supabase
        .from("stock_issues")
        .insert({
          product_id: productId,
          quantity: amount,
          issued_to: issuedTo.trim(),
          issued_by: user.id,
          reference_number: referenceNumber.trim() || null,
          notes: notes.trim() || null,
        })
        .select()
        .single();

      if (issueError) {
        throw issueError;
      }

      const { error: productError } = await supabase
        .from("products")
        .update({
          quantity: newQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", productId);

      if (productError) {
        throw productError;
      }

      const { error: movementError } = await supabase
        .from("stock_movements")
        .insert({
          product_id: productId,
          movement_type: "ISSUE",
          quantity: amount,
          reference_id: issue.id,
          performed_by: user.id,
        });

      if (movementError) {
        throw movementError;
      }

      alert("Stock issued successfully.");

      setProductId("");
      setQuantity("");
      setIssuedTo("");
      setReferenceNumber("");
      setNotes("");

      setProducts((current) =>
        current.map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: newQuantity,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error("Issue stock error:", error);

      alert(error instanceof Error ? error.message : "Failed to issue stock.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Issue Stock</h1>
          <p>Issue products to departments or staff.</p>
        </div>
      </div>

      <div className="form-panel">
        <h2>Issue Stock</h2>

        {loadingProducts ? (
          <p>Loading products...</p>
        ) : (
          <form onSubmit={issueStock}>
            <div className="form-grid">
              <div className="form-group">
                <label>Product</label>

                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">Select product</option>

                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.id}
                      disabled={product.quantity === 0}
                    >
                      {product.name} ({product.sku}) — Available:{" "}
                      {product.quantity}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Quantity</label>

                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Issued To</label>

                <input
                  value={issuedTo}
                  onChange={(e) => setIssuedTo(e.target.value)}
                  placeholder="Department or person"
                />
              </div>

              <div className="form-group">
                <label>Reference Number</label>

                <input
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="e.g. ISS-001"
                />
              </div>

              <div className="form-group">
                <label>Notes</label>

                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes"
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? "Issuing..." : "Issue Stock"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default IssueStock;
