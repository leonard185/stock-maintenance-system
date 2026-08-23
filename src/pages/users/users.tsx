import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type UserRole = "administrator" | "manager" | "store_keeper";

interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

function Users() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchUsers = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .order("created_at", {
          ascending: false,
        });

      if (cancelled) return;

      if (error) {
        console.error("Users error:", error);
        setLoading(false);
        return;
      }

      setUsers(data ?? []);
      setLoading(false);
    };

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase()),
  );

  const formatRole = (role: UserRole) => {
    if (role === "store_keeper") {
      return "Store Keeper";
    }

    if (role === "administrator") {
      return "Administrator";
    }

    return "Manager";
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage system users and their assigned roles.</p>
        </div>
      </div>

      <div className="content-panel">
        <div className="table-toolbar">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <span>{users.length} users</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">No users found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.full_name}</strong>
                    </td>

                    <td>
                      <span className="status-badge">
                        {formatRole(user.role)}
                      </span>
                    </td>

                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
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

export default Users;
