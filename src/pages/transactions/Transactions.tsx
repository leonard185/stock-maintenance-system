import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Product {
  name: string;
  sku: string;
}

interface Profile {
  full_name: string;
}

interface Transaction {
  id: string;
  product_id: string;
  movement_type: string;
  quantity: number;
  reference_id: string | null;
  performed_by: string;
  created_at: string;
  products: Product | null;
  profiles: Profile | null;
}

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchTransactions = async () => {
      const { data, error } = await supabase
        .from("stock_movements")
        .select(
          `
          id,
          product_id,
          movement_type,
          quantity,
          reference_id,
          performed_by,
          created_at,
          products (
            name,
            sku
          ),
          profiles (
            full_name
          )
        `,
        )
        .order("created_at", {
          ascending: false,
        });

      if (cancelled) {
        return;
      }

      if (error) {
        console.error("Transactions error:", error);

        setLoading(false);
        return;
      }

      if (data) {
        const transactionData: Transaction[] = data.map((transaction) => ({
          id: transaction.id,
          product_id: transaction.product_id,
          movement_type: transaction.movement_type,
          quantity: transaction.quantity,
          reference_id: transaction.reference_id,
          performed_by: transaction.performed_by,
          created_at: transaction.created_at,
          products: transaction.products
            ? {
                name: transaction.products?.[0]?.name,
                sku: transaction.products?.[0]?.sku,
              }
            : null,
          profiles: transaction.profiles?.[0]
            ? { full_name: transaction.profiles[0].full_name }
            : null,
        }));
        setTransactions(transactionData);
      } else {
        setTransactions([]);
      }

      setLoading(false);
    };

    fetchTransactions();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTransactions = transactions.filter((transaction) => {
    const value = search.toLowerCase();

    return (
      transaction.products?.name.toLowerCase().includes(value) ||
      transaction.products?.sku.toLowerCase().includes(value) ||
      transaction.movement_type.toLowerCase().includes(value) ||
      transaction.profiles?.full_name.toLowerCase().includes(value)
    );
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Transactions</h1>

          <p>Complete stock movement history.</p>
        </div>
      </div>

      <div className="content-panel">
        <div className="table-toolbar">
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <span>{transactions.length} transactions</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading transactions...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">No transactions found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Performed By</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => {
                  const isReceipt =
                    transaction.movement_type.toUpperCase() === "RECEIPT";

                  return (
                    <tr key={transaction.id}>
                      <td>
                        {new Date(transaction.created_at).toLocaleString()}
                      </td>

                      <td>
                        <strong>
                          {transaction.products?.name ?? "Unknown Product"}
                        </strong>
                      </td>

                      <td>{transaction.products?.sku ?? "—"}</td>

                      <td>
                        <span
                          className={`status-badge ${
                            isReceipt ? "in-stock" : "out-of-stock"
                          }`}
                        >
                          {transaction.movement_type}
                        </span>
                      </td>

                      <td>
                        {isReceipt ? "+" : "-"}
                        {transaction.quantity}
                      </td>

                      <td>
                        {transaction.profiles?.full_name ?? "Unknown User"}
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

export default Transactions;
