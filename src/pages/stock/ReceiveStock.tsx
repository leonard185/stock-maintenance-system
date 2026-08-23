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

interface Supplier {
  id: string;
  name: string;
}

function ReceiveStock() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [productId, setProductId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      const [productsResult, suppliersResult] = await Promise.all([
        supabase
          .from("products")
          .select("id,name,sku,quantity,unit")
          .order("name"),

        supabase.from("suppliers").select("id,name").order("name"),
      ]);

      if (cancelled) return;

      if (productsResult.error) {
        console.error(productsResult.error);
      } else {
        setProducts(productsResult.data ?? []);
      }

      if (suppliersResult.error) {
        console.error(suppliersResult.error);
      } else {
        setSuppliers(suppliersResult.data ?? []);
      }

      setLoadingData(false);
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const receiveStock = async (e: FormEvent) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (!productId) {
      alert("Select a product.");
      return;
    }

    if (!supplierId) {
      alert("Select a supplier.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      alert("Enter a valid quantity.");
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

      const product = products.find((item) => item.id === productId);

      if (!product) {
        alert("Product not found.");
        return;
      }

      const newQuantity = product.quantity + amount;

      const { error: receiptError } = await supabase
        .from("stock_receipts")
        .insert({
          product_id: productId,
          supplier_id: supplierId,
          quantity: amount,
          reference_number: referenceNumber.trim() || null,
          received_by: user.id,
          notes: notes.trim() || null,
        })
        .select()
        .single();

      if (receiptError) {
        throw receiptError;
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
          movement_type: "RECEIPT",
          quantity: amount,
          performed_by: user.id,
        });

      if (movementError) {
        throw movementError;
      }

      alert("Stock received successfully.");

      setProductId("");
      setSupplierId("");
      setQuantity("");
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
      console.error("Receive stock error:", error);

      alert(
        error instanceof Error ? error.message : "Failed to receive stock.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Receive Stock</h1>
          <p>Record stock received from suppliers.</p>
        </div>
      </div>

      <div className="form-panel">
        <h2>Receive Stock</h2>

        {loadingData ? (
          <p>Loading products and suppliers...</p>
        ) : (
          <form onSubmit={receiveStock}>
            <div className="form-grid">
              <div className="form-group">
                <label>Product</label>

                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">Select product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku}) — Current:{" "}
                      {product.quantity}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Supplier</label>

                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                >
                  <option value="">Select supplier</option>

                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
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
                  placeholder="Enter quantity"
                />
              </div>

              <div className="form-group">
                <label>Reference Number</label>

                <input
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="e.g. GRN-001"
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
                {loading ? "Receiving..." : "Receive Stock"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ReceiveStock;
