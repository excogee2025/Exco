import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, apiError } from "../api/client";
import type { Order } from "../api/types";
import { Spinner } from "../components/Spinner";
import { useToast } from "../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../lib/format";

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    api
      .get<{ data: Order }>(`/orders/${id}`)
      .then((r) => setOrder(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [id, notify]);

  if (loading) return <Spinner label="Loading order..." />;
  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-slate-500">Order not found.</p>
        <Link to="/orders" className="btn-primary mt-4">
          Back to orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/orders" className="text-sm font-semibold text-brand-700">
        ← Back to orders
      </Link>

      <div className="card mt-4 overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Order reference</p>
              <h1 className="text-xl font-bold text-slate-900">{order.reference}</h1>
            </div>
            <span className={`badge ${statusClass(order.status)} px-3 py-1.5`}>
              {order.status}
            </span>
          </div>
          {order.status === "COMPLETED" && (
            <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              ✓ Data delivered to {order.recipientPhone}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 border-b border-slate-100 p-6 text-sm">
          <div>
            <p className="text-slate-500">Recipient</p>
            <p className="font-medium text-slate-900">{order.recipientPhone}</p>
          </div>
          <div>
            <p className="text-slate-500">Payment method</p>
            <p className="font-medium text-slate-900">{order.paymentMethod}</p>
          </div>
          <div>
            <p className="text-slate-500">Date</p>
            <p className="font-medium text-slate-900">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-slate-500">Total</p>
            <p className="font-medium text-slate-900">{formatCurrency(order.totalAmount)}</p>
          </div>
        </div>

        <div className="p-6">
          <h2 className="mb-3 font-semibold text-slate-900">Items</h2>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{item.bundleName}</p>
                  <p className="text-slate-500">
                    {item.networkName} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-semibold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
