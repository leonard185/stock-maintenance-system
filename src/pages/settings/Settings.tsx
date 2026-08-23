import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Profile {
  id: string;
  full_name: string;
  role: string;
  created_at: string;
}

function Settings() {
  const [profile, setProfile] = useState<Profile | null>(null);

  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || cancelled) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id,full_name,role,created_at")
        .eq("id", user.id)
        .single();

      if (cancelled) return;

      if (error) {
        console.error("Profile error:", error);
      } else if (data) {
        setProfile(data);
        setFullName(data.full_name);
      }

      setLoading(false);
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const saveProfile = async () => {
    if (!profile) return;

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setMessage("Full name cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: trimmedName,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    if (error) {
      console.error("Update profile error:", error);

      setMessage("Failed to update profile.");
    } else {
      setProfile({
        ...profile,
        full_name: trimmedName,
      });

      setMessage("Profile updated successfully.");
    }

    setSaving(false);
  };

  const changePassword = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      setMessage("No email address is associated with this account.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(user.email);

    if (error) {
      console.error("Password reset error:", error);

      setMessage("Failed to send password reset email.");
      return;
    }

    setMessage("Password reset instructions have been sent to your email.");
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Settings</h1>

          <p>Manage your account settings.</p>
        </div>
      </div>

      <div className="content-panel">
        <h2>Profile</h2>

        <div className="form-group">
          <label>Full Name</label>

          <input
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Role</label>

          <input type="text" value={profile?.role ?? ""} disabled />
        </div>

        <button type="button" onClick={saveProfile} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>

        {message && <p className="form-message">{message}</p>}
      </div>

      <div className="content-panel">
        <h2>Security</h2>

        <p>You can request a password reset email for your account.</p>

        <button type="button" onClick={changePassword}>
          Reset Password
        </button>
      </div>
    </div>
  );
}

export default Settings;
