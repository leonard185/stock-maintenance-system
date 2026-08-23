import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Search, Truck } from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/useAuth";

interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
}

function Suppliers() {
  const { profile } = useAuth();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const loadSuppliers = async () => {
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Suppliers error:", error);
      setLoading(false);
      return;
    }

    setSuppliers(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchSuppliers = async () => {
      const { data, error } = await supabase
        .from("suppliers")
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Suppliers error:", error);
        setLoading(false);
        return;
      }

      setSuppliers(data ?? []);
      setLoading(false);
    };

    fetchSuppliers();

    return () => {
      cancelled = true;
    };
  }, []);

  const addSupplier = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Supplier name is required.");
      return;
    }

    const { error } = await supabase.from("suppliers").insert({
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      address: address.trim() || null,
    });

    if (error) {
      console.error("Add supplier error:", error);
      alert(error.message);
      return;
    }

    alert("Supplier added successfully.");

    setName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setShowForm(false);

    await loadSuppliers();
  };

  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase();

    return (
      supplier.name.toLowerCase().includes(searchText) ||
      (supplier.phone ?? "").toLowerCase().includes(searchText) ||
      (supplier.email ?? "").toLowerCase().includes(searchText)
    );
  });

  const canManageSuppliers =
    profile?.role === "administrator" || profile?.role === "manager";

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Suppliers</h1>

          <p>Manage your stock suppliers.</p>
        </div>

        {canManageSuppliers && (
          <button className="primary-button" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            Add Supplier
          </button>
        )}
      </div>

      {showForm && (
        <div className="form-panel">
          <div className="panel-header">
            <h2>Add Supplier</h2>

            <button className="close-button" onClick={() => setShowForm(false)}>
              ×
            </button>
          </div>

          <form onSubmit={addSupplier}>
            <div className="form-grid">
              <div className="form-group">
                <label>Supplier Name</label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter supplier name"
                />
              </div>

              <div className="form-group">
                <label>Phone</label>

                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0712345678"
                />
              </div>

              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="supplier@example.com"
                />
              </div>

              <div className="form-group">
                <label>Address</label>

                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Supplier address"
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

              <button type="submit" className="primary-button">
                Save Supplier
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
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <span>{suppliers.length} suppliers</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading suppliers...</div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="empty-state">
            <Truck size={35} />

            <h3>No suppliers found</h3>

            <p>Add your first supplier to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <strong>{supplier.name}</strong>
                    </td>

                    <td>{supplier.phone || "—"}</td>

                    <td>{supplier.email || "—"}</td>

                    <td>{supplier.address || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Suppliers;
