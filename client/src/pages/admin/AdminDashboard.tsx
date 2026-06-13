import { useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { AdminStats } from "../../api/types";
import { Spinner } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../../lib/format";

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    api
      .get<{ data: AdminStats }>("/admin/stats")
      .then((r) => setStats(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (!stats) return null;

  const cards = [
    { label: "Revenue", value: formatCurrency(stats.revenue), icon: "💰" },
    { label: "Orders", value: stats.orderCount, icon: "🧾" },
    { label: "Customers", value: stats.userCount, icon: "👥" },
    { label: "Bundles", value: stats.bundleCount, icon: "📦" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{c.label}</span>
              <span className="text-xl">{c.icon}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Orders by status</h2>
          <div className="space-y-2">
            {stats.ordersByStatus.length === 0 && (
              <p className="text-sm text-slate-500">No orders yet.</p>
            )}
            {stats.ordersByStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <span className={`badge ${statusClass(s.status)}`}>{s.status}</span>
                <span className="font-semibold text-slate-900">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Top selling bundles</h2>
          <div className="space-y-2">
            {stats.topBundles.length === 0 && (
              <p className="text-sm text-slate-500">No sales yet.</p>
            )}
            {stats.topBundles.map((b, i) => (
              <div key={b.bundleName} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">
                  {i + 1}. {b.bundleName}{" "}
                  <span className="text-slate-400">({b.networkName})</span>
                </span>
                <span className="font-semibold text-slate-900">{b.sold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Recent orders</h2>
        {stats.recentOrders.length === 0 ? (
          <p className="text-sm text-slate-500">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 font-medium text-slate-900">{o.reference}</td>
                    <td className="py-2 text-slate-600">{o.user?.name ?? "—"}</td>
                    <td className="py-2 text-slate-600">{formatCurrency(o.totalAmount)}</td>
                    <td className="py-2">
                      <span className={`badge ${statusClass(o.status)}`}>{o.status}</span>
                    </td>
                    <td className="py-2 text-slate-500">{formatDate(o.createdAt)}</td>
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
