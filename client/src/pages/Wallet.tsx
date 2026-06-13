import { FormEvent, useEffect, useState } from "react";
import { api, apiError } from "../api/client";
import type { Transaction } from "../api/types";
import { Spinner } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCurrency, formatDate, statusClass } from "../lib/format";

const quickAmounts = [10, 20, 50, 100];

export function Wallet() {
  const { user, refresh } = useAuth();
  const { notify } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("20");
  const [method, setMethod] = useState("MOMO");
  const [submitting, setSubmitting] = useState(false);

  function loadTransactions() {
    api
      .get<{ data: Transaction[] }>("/transactions")
      .then((r) => setTransactions(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(loadTransactions, [notify]);

  async function handleTopup(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) {
      notify("Enter a valid amount", "error");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/wallet/topup", { amount: value, method });
      await refresh();
      loadTransactions();
      notify(`Wallet topped up with ${formatCurrency(value)}`, "success");
    } catch (err) {
      notify(apiError(err, "Top-up failed"), "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Wallet</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="card bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
            <p className="text-sm text-brand-100">Available balance</p>
            <p className="mt-1 text-4xl font-extrabold">
              {formatCurrency(user?.walletBalance ?? 0)}
            </p>
            <p className="mt-2 text-sm text-brand-100">
              Use your balance to pay for bundles instantly.
            </p>
          </div>

          <form onSubmit={handleTopup} className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Top up wallet</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {quickAmounts.map((a) => (
                <button
                  type="button"
                  key={a}
                  onClick={() => setAmount(String(a))}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    amount === String(a)
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {formatCurrency(a)}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <label className="label">Amount (₵)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <label className="label">Method</label>
              <select
                className="input"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="MOMO">Mobile Money</option>
                <option value="CARD">Card</option>
              </select>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full" disabled={submitting}>
              {submitting ? "Processing..." : "Top up"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Transaction history</h2>
          {loading ? (
            <Spinner />
          ) : transactions.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              No transactions yet.
            </div>
          ) : (
            <div className="card divide-y divide-slate-100">
              {transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-slate-900">
                      {t.description ?? t.type}
                    </p>
                    <p className="text-sm text-slate-500">
                      {t.reference} · {formatDate(t.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-semibold ${
                        t.type === "TOPUP" ? "text-green-600" : "text-slate-900"
                      }`}
                    >
                      {t.type === "TOPUP" ? "+" : "−"}
                      {formatCurrency(t.amount)}
                    </p>
                    <span className={`badge ${statusClass(t.status)}`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
