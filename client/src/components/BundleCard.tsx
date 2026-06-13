import type { Bundle } from "../api/types";
import {
  categoryClass,
  formatCurrency,
  formatData,
  formatValidity,
} from "../lib/format";
import { NetworkBadge } from "./NetworkBadge";

export function BundleCard({
  bundle,
  onAdd,
  onBuy,
}: {
  bundle: Bundle;
  onAdd: (b: Bundle) => void;
  onBuy: (b: Bundle) => void;
}) {
  return (
    <div className="card flex flex-col p-5 transition hover:shadow-md">
      <div className="mb-3 flex items-start justify-between">
        <NetworkBadge network={bundle.network} />
        <div className="flex flex-col items-end gap-1">
          <span className={`badge ${categoryClass(bundle.category)}`}>
            {bundle.category}
          </span>
          {bundle.isPopular && (
            <span className="badge bg-amber-100 text-amber-700">Popular</span>
          )}
        </div>
      </div>

      <h3 className="text-base font-semibold text-slate-900">{bundle.name}</h3>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-brand-700">
          {formatData(bundle.dataAmountMb)}
        </span>
        <span className="text-sm text-slate-500">
          · {formatValidity(bundle.validityDays)}
        </span>
      </div>
      {bundle.description && (
        <p className="mt-1.5 text-sm text-slate-500">{bundle.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-lg font-bold text-slate-900">
          {formatCurrency(bundle.price)}
        </span>
        <div className="flex gap-2">
          <button className="btn-secondary px-3 py-2" onClick={() => onAdd(bundle)}>
            Add
          </button>
          <button className="btn-primary px-3 py-2" onClick={() => onBuy(bundle)}>
            Buy now
          </button>
        </div>
      </div>
    </div>
  );
}
