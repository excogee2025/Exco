import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, apiError } from "../api/client";
import type { Order } from "../api/types";
import { EmptyState, Spinner } from "../components/Spinner";
import { useToast } from "../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../lib/format";

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    api
      .get<{ data: Order[] }>("/orders")
      .then((r) => setOrders(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading) return <Spinner label="Loading orders..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My orders</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" subtitle="Your purchases will appear here.">
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/orders/${o.id}`}
              className="card flex flex-col gap-3 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{o.reference}</span>
                  <span className={`badge ${statusClass(o.status)}`}>{o.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {o.items.length} item{o.items.length > 1 ? "s" : ""} · To {o.recipientPhone} ·{" "}
                  {formatDate(o.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-900">
                  {formatCurrency(o.totalAmount)}
                </p>
                <p className="text-sm text-brand-700">View details →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
