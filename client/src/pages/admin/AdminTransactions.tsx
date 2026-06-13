import { useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { Transaction } from "../../api/types";
import { Spinner } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../../lib/format";

export function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    api
      .get<{ data: Transaction[] }>("/admin/transactions")
      .then((r) => setTransactions(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading) return <Spinner label="Loading transactions..." />;

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Transactions ({transactions.length})
      </h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No transactions yet.
                </td>
              </tr>
            )}
            {transactions.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{t.reference}</td>
                <td className="px-4 py-3 text-slate-600">{t.user?.name ?? "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      t.type === "TOPUP"
                        ? "bg-green-100 text-green-700"
                        : t.type === "REFUND"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(t.amount)}</td>
                <td className="px-4 py-3 text-slate-600">{t.method}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(t.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${statusClass(t.status)}`}>{t.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
