import { useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { AdminUser } from "../../api/types";
import { Spinner } from "../../components/Spinner";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate } from "../../lib/format";

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();
  const { user: current } = useAuth();

  function load() {
    api
      .get<{ data: AdminUser[] }>("/admin/users")
      .then((r) => setUsers(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, [notify]);

  async function patchUser(u: AdminUser, data: Partial<{ role: string; isActive: boolean }>) {
    try {
      await api.patch(`/admin/users/${u.id}`, data);
      notify("User updated", "success");
      load();
    } catch (err) {
      notify(apiError(err, "Update failed"), "error");
    }
  }

  if (loading) return <Spinner label="Loading users..." />;

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Users ({users.length})</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => {
              const isSelf = u.id === current?.id;
              return (
                <tr key={u.id} className={u.isActive ? "" : "opacity-60"}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatCurrency(u.walletBalance)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u._count.orders}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        u.role === "ADMIN"
                          ? "bg-brand-100 text-brand-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isSelf ? (
                      <span className="text-xs text-slate-400">You</span>
                    ) : (
                      <div className="flex justify-end gap-1">
                        <button
                          className="btn-ghost px-2 py-1"
                          onClick={() =>
                            patchUser(u, { role: u.role === "ADMIN" ? "USER" : "ADMIN" })
                          }
                        >
                          {u.role === "ADMIN" ? "Demote" : "Make admin"}
                        </button>
                        <button
                          className={`btn-ghost px-2 py-1 ${u.isActive ? "text-red-600" : "text-green-600"}`}
                          onClick={() => patchUser(u, { isActive: !u.isActive })}
                        >
                          {u.isActive ? "Disable" : "Enable"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
