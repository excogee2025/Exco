import { FormEvent, useState } from "react";
import { api, apiError } from "../api/client";
import type { User } from "../api/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCurrency, formatDate } from "../lib/format";

export function Profile() {
  const { user, setUser } = useAuth();
  const { notify } = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.patch<{ data: { user: User } }>("/auth/me", { name, phone });
      setUser(res.data.data.user);
      notify("Profile updated", "success");
    } catch (err) {
      notify(apiError(err, "Update failed"), "error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.post("/auth/change-password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      notify("Password changed", "success");
    } catch (err) {
      notify(apiError(err, "Could not change password"), "error");
    } finally {
      setSavingPassword(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My profile</h1>

      <div className="card mb-6 flex items-center gap-4 p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900">{user.name}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <p className="mt-1 text-sm">
            <span className="badge bg-green-100 text-green-700">
              {formatCurrency(user.walletBalance)} balance
            </span>{" "}
            <span className="text-slate-400">Joined {formatDate(user.createdAt)}</span>
          </p>
        </div>
      </div>

      <form onSubmit={saveProfile} className="card mb-6 p-6">
        <h2 className="text-lg font-semibold text-slate-900">Account details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={savingProfile}>
          {savingProfile ? "Saving..." : "Save changes"}
        </button>
      </form>

      <form onSubmit={savePassword} className="card p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              className="input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
        </div>
        <button type="submit" className="btn-secondary mt-4" disabled={savingPassword}>
          {savingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
