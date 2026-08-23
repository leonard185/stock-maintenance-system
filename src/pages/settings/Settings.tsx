import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Profile {
  id: string;
  full_name: string;
  role: string;
  created_at: string;
  updated_at?: string;
}

function Settings() {
  const [profile, setProfile] = useState<Profile | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          console.error("Get user error:", userError);

          if (!cancelled) {
            setErrorMessage("Unable to load your account.");
            setLoading(false);
          }

          return;
        }

        if (!user) {
          if (!cancelled) {
            setErrorMessage("You are not logged in.");
            setLoading(false);
          }

          return;
        }

        // Email comes from Supabase Auth
        if (!cancelled) {
          setEmail(user.email ?? "");
        }

        // Profile information comes from the profiles table
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, role, created_at, updated_at")
          .eq("id", user.id)
          .maybeSingle();

        if (cancelled) {
          return;
        }

        if (error) {
          console.error("Profile fetch error:", error);

          setErrorMessage(`Failed to load profile: ${error.message}`);
          setLoading(false);
          return;
        }

        if (!data) {
          setErrorMessage("Your profile record was not found.");
          setLoading(false);
          return;
        }

        setProfile(data);
        setFullName(data.full_name ?? "");
        setLoading(false);
      } catch (error) {
        console.error("Settings error:", error);

        if (!cancelled) {
          setErrorMessage("Something went wrong while loading your settings.");
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const saveProfile = async () => {
    if (!profile) {
      setErrorMessage("Profile information is not loaded.");
      return;
    }

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setErrorMessage("Full name cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage("Your session has expired. Please log in again.");
        setSaving(false);
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: trimmedName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) {
        console.error("Update profile error:", error);

        setErrorMessage(`Failed to update profile: ${error.message}`);
        setSaving(false);
        return;
      }

      setProfile((current) =>
        current
          ? {
              ...current,
              full_name: trimmedName,
            }
          : current,
      );

      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error("Save profile error:", error);

      setErrorMessage(
        "An unexpected error occurred while saving your profile.",
      );
    }

    setSaving(false);
  };

  const changePassword = async () => {
    setResettingPassword(true);
    setMessage("");
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.email) {
        setErrorMessage("No email address is associated with this account.");

        setResettingPassword(false);
        return;
      }

      const redirectUrl = `${window.location.origin}/auth/reset-password`;

      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        console.error("Password reset error:", error);

        setErrorMessage(
          `Failed to send password reset email: ${error.message}`,
        );

        setResettingPassword(false);
        return;
      }

      setMessage("Password reset instructions have been sent to your email.");
    } catch (error) {
      console.error("Password reset error:", error);

      setErrorMessage("Unable to send password reset email.");
    }

    setResettingPassword(false);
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

      {/* PROFILE */}

      <div className="content-panel">
        <h2>Profile</h2>

        <div className="form-group">
          <label>Full Name</label>

          <input
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label>Email</label>

          <input type="email" value={email} disabled />
        </div>

        <div className="form-group">
          <label>Role</label>

          <input type="text" value={profile?.role ?? ""} disabled />
        </div>

        <button type="button" onClick={saveProfile} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* SECURITY */}

      <div className="content-panel">
        <h2>Security</h2>

        <p>Request a password reset email for your account.</p>

        <button
          type="button"
          onClick={changePassword}
          disabled={resettingPassword}
        >
          {resettingPassword ? "Sending..." : "Reset Password"}
        </button>
      </div>

      {/* MESSAGES */}

      {message && <p className="form-message">{message}</p>}

      {errorMessage && <p className="form-message error">{errorMessage}</p>}
    </div>
  );
}

export default Settings;
