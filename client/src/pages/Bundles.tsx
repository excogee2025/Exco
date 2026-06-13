import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, apiError } from "../api/client";
import type { Bundle, Network } from "../api/types";
import { BundleCard } from "../components/BundleCard";
import { EmptyState, Spinner } from "../components/Spinner";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const categories = ["ALL", "DAILY", "WEEKLY", "MONTHLY", "UNLIMITED", "SOCIAL"];

export function Bundles() {
  const [params, setParams] = useSearchParams();
  const [networks, setNetworks] = useState<Network[]>([]);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("search") ?? "");
  const { add } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();

  const network = params.get("network") ?? "";
  const category = params.get("category") ?? "ALL";
  const sort = params.get("sort") ?? "price";

  useEffect(() => {
    api
      .get<{ data: Network[] }>("/networks")
      .then((r) => setNetworks(r.data.data))
      .catch((e) => notify(apiError(e), "error"));
  }, [notify]);

  useEffect(() => {
    setLoading(true);
    const query: Record<string, string> = { sort };
    if (network) query.network = network;
    if (category && category !== "ALL") query.category = category;
    const s = params.get("search");
    if (s) query.search = s;
    api
      .get<{ data: Bundle[] }>("/bundles", { params: query })
      .then((r) => setBundles(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [network, category, sort, params, notify]);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value && value !== "ALL") next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setParam("search", search.trim());
  }

  function handleAdd(b: Bundle) {
    add(b);
    notify(`${b.name} added to cart`, "success");
  }

  function handleBuy(b: Bundle) {
    add(b);
    navigate("/checkout");
  }

  const activeNetwork = useMemo(
    () => networks.find((n) => n.slug === network),
    [networks, network],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">
        {activeNetwork ? `${activeNetwork.name} bundles` : "All data bundles"}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Pick a bundle and we'll deliver it instantly to any number.
      </p>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setParam("network", "")}
            className={`badge px-3 py-1.5 ${
              !network ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            All networks
          </button>
          {networks.map((n) => (
            <button
              key={n.id}
              onClick={() => setParam("network", n.slug)}
              className={`badge px-3 py-1.5 ${
                network === n.slug
                  ? "bg-brand-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {n.name}
            </button>
          ))}
        </div>

        <form onSubmit={submitSearch} className="flex gap-2">
          <input
            className="input w-full sm:w-56"
            placeholder="Search bundles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-secondary">
            Search
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setParam("category", c)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                category === c
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {c.charAt(0) + c.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <select
          className="input w-auto"
          value={sort}
          onChange={(e) => setParam("sort", e.target.value)}
        >
          <option value="price">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="data_desc">Most data</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="mt-6">
        {loading ? (
          <Spinner />
        ) : bundles.length === 0 ? (
          <EmptyState title="No bundles found" subtitle="Try a different filter or search." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bundles.map((b) => (
              <BundleCard key={b.id} bundle={b} onAdd={handleAdd} onBuy={handleBuy} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
