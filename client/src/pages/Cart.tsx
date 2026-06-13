import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { EmptyState } from "../components/Spinner";
import { NetworkBadge } from "../components/NetworkBadge";
import { formatCurrency, formatData, formatValidity } from "../lib/format";

export function Cart() {
  const { items, total, setQuantity, remove, clear } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Your cart</h1>
        <EmptyState title="Your cart is empty" subtitle="Browse bundles to add some data." />
        <div className="mt-4 text-center">
          <Link to="/bundles" className="btn-primary">
            Browse bundles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Your cart</h1>
        <button onClick={clear} className="btn-ghost text-red-600">
          Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {items.map(({ bundle, quantity }) => (
            <div key={bundle.id} className="card flex items-center gap-4 p-4">
              <NetworkBadge network={bundle.network} />
              <div className="flex-1">
                <p className="font-semibold text-slate-900">{bundle.name}</p>
                <p className="text-sm text-slate-500">
                  {formatData(bundle.dataAmountMb)} · {formatValidity(bundle.validityDays)} ·{" "}
                  {formatCurrency(bundle.price)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="h-8 w-8 rounded-lg ring-1 ring-slate-200 hover:bg-slate-50"
                  onClick={() => setQuantity(bundle.id, quantity - 1)}
                >
                  −
                </button>
                <span className="w-6 text-center font-medium">{quantity}</span>
                <button
                  className="h-8 w-8 rounded-lg ring-1 ring-slate-200 hover:bg-slate-50"
                  onClick={() => setQuantity(bundle.id, quantity + 1)}
                >
                  +
                </button>
              </div>
              <div className="w-20 text-right font-semibold text-slate-900">
                {formatCurrency(bundle.price * quantity)}
              </div>
              <button
                onClick={() => remove(bundle.id)}
                className="text-slate-400 hover:text-red-600"
                aria-label="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="card h-fit p-6">
          <h2 className="text-lg font-semibold text-slate-900">Order summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Items</span>
              <span>{items.length}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <button className="btn-primary mt-6 w-full" onClick={() => navigate("/checkout")}>
            Proceed to checkout
          </button>
          <Link to="/bundles" className="btn-ghost mt-2 w-full">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
