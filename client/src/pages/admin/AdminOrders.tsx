import { useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { Order } from "../../api/types";
import { Spinner } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../../lib/format";

const statuses = ["", "PENDING", "PROCESSING", "COMPLETED", "FAILED"];
const editable = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const { notify } = useToast();

  function load() {
    setLoading(true);
    api
      .get<{ data: Order[] }>("/admin/orders", {
        params: filter ? { status: filter } : {},
      })
      .then((r) => setOrders(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter, notify]);

  async function updateStatus(order: Order, status: string) {
    try {
      await api.patch(`/admin/orders/${order.id}`, { status });
      notify(`Order marked ${status}`, "success");
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: status as Order["status"] } : o)),
      );
    } catch (err) {
      notify(apiError(err, "Update failed"), "error");
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Orders</h2>
        <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s || "All statuses"}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              )}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{o.reference}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {o.user?.name}
                    <span className="block text-xs text-slate-400">{o.user?.email}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o.recipientPhone}</td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(o.totalAmount)}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o, e.target.value)}
                      className={`rounded-lg border-none px-2 py-1 text-xs font-medium ${statusClass(o.status)}`}
                    >
                      {editable.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
