import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, apiError } from "../api/client";
import type { Order } from "../api/types";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EmptyState } from "../components/Spinner";
import { NetworkBadge } from "../components/NetworkBadge";
import { formatCurrency, formatData } from "../lib/format";

const methods = [
  { value: "WALLET", label: "Wallet balance", icon: "👛" },
  { value: "MOMO", label: "Mobile Money", icon: "📱" },
  { value: "CARD", label: "Debit / Credit Card", icon: "💳" },
];

export function Checkout() {
  const { items, total, clear } = useCart();
  const { user, refresh } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [recipientPhone, setRecipientPhone] = useState(user?.phone ?? "");
  const [paymentMethod, setPaymentMethod] = useState("WALLET");
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState title="Nothing to checkout" subtitle="Your cart is empty." />
        <div className="mt-4 text-center">
          <Link to="/bundles" className="btn-primary">
            Browse bundles
          </Link>
        </div>
      </div>
    );
  }

  const insufficient = paymentMethod === "WALLET" && (user?.walletBalance ?? 0) < total;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (insufficient) {
      notify("Insufficient wallet balance. Please top up.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ data: Order }>("/orders", {
        recipientPhone,
        paymentMethod,
        items: items.map((i) => ({ bundleId: i.bundle.id, quantity: i.quantity })),
      });
      clear();
      await refresh();
      notify("Order placed successfully!", "success");
      navigate(`/orders/${res.data.data.id}`);
    } catch (err) {
      notify(apiError(err, "Checkout failed"), "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Recipient</h2>
            <p className="text-sm text-slate-500">
              Enter the phone number that should receive the data.
            </p>
            <div className="mt-4">
              <label className="label">Recipient phone number</label>
              <input
                className="input"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="0551234567"
                required
                minLength={7}
              />
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Payment method</h2>
            <div className="mt-4 space-y-3">
              {methods.map((m) => (
                <label
                  key={m.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    paymentMethod === m.value
                      ? "border-brand-500 bg-brand-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="method"
                    value={m.value}
                    checked={paymentMethod === m.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-brand-600"
                  />
                  <span className="text-xl">{m.icon}</span>
                  <span className="flex-1 font-medium text-slate-800">{m.label}</span>
                  {m.value === "WALLET" && (
                    <span className="text-sm text-slate-500">
                      Balance: {formatCurrency(user?.walletBalance ?? 0)}
                    </span>
                  )}
                </label>
              ))}
            </div>
            {insufficient && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Insufficient wallet balance.{" "}
                <Link to="/wallet" className="font-semibold underline">
                  Top up your wallet
                </Link>{" "}
                or choose another payment method.
              </p>
            )}
          </div>
        </div>

        <div className="card h-fit p-6">
          <h2 className="text-lg font-semibold text-slate-900">Order summary</h2>
          <div className="mt-4 space-y-3">
            {items.map(({ bundle, quantity }) => (
              <div key={bundle.id} className="flex items-center gap-3">
                <NetworkBadge network={bundle.network} size="sm" />
                <div className="flex-1 text-sm">
                  <p className="font-medium text-slate-800">{bundle.name}</p>
                  <p className="text-slate-500">
                    {formatData(bundle.dataAmountMb)} × {quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatCurrency(bundle.price * quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <button type="submit" className="btn-primary mt-6 w-full" disabled={submitting}>
            {submitting ? "Processing..." : `Pay ${formatCurrency(total)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
