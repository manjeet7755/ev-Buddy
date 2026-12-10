import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";

export default function ProfileSettingsPage() {
  const { user, isProvider, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    try {
      await authService.updateProfile({ name, phone });
      await refreshUser();
      setStatusMsg("Profile updated successfully.");
    } catch {
      setStatusMsg("Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleEnableProvider = async () => {
    setStatusMsg("");
    try {
      await authService.enableProviderRole({});
      await refreshUser();
      setStatusMsg("Charger Provider role activated on your account.");
    } catch {
      setStatusMsg("Could not activate provider role.");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Profile &amp; Settings</h1>
        <p className="text-sm text-ink-secondary">Manage your unified EV Buddy account.</p>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Full Name</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Phone</label>
          <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {!isProvider && (
        <div className="card p-6">
          <h2 className="text-base font-semibold text-ink">Become a Charger Provider</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            List your private or commercial EV chargers and earn money without creating a second account.
          </p>
          <button onClick={handleEnableProvider} className="btn-primary mt-4">
            Activate Provider Dashboard
          </button>
        </div>
      )}
    </div>
  );
}