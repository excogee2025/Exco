import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, apiError } from "../api/client";
import type { Bundle, Network } from "../api/types";
import { BundleCard } from "../components/BundleCard";
import { NetworkBadge } from "../components/NetworkBadge";
import { Spinner } from "../components/Spinner";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const features = [
  { icon: "⚡", title: "Instant delivery", text: "Bundles are activated within seconds of payment." },
  { icon: "🔒", title: "Secure payments", text: "Pay via wallet, mobile money or card safely." },
  { icon: "💸", title: "Best prices", text: "Affordable data for every network and budget." },
  { icon: "🎧", title: "24/7 support", text: "We're always here to help you stay connected." },
];

export function Home() {
  const [networks, setNetworks] = useState<Network[]>([]);
  const [popular, setPopular] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get<{ data: Network[] }>("/networks"),
      api.get<{ data: Bundle[] }>("/bundles", { params: { popular: true } }),
    ])
      .then(([n, b]) => {
        setNetworks(n.data.data);
        setPopular(b.data.data.slice(0, 6));
      })
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  function handleAdd(b: Bundle) {
    add(b);
    notify(`${b.name} added to cart`, "success");
  }

  function handleBuy(b: Bundle) {
    add(b);
    navigate("/checkout");
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="badge bg-white/15 text-white">⚡ Instant data top-ups</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">
              Buy mobile data bundles in seconds
            </h1>
            <p className="mt-4 max-w-md text-brand-100">
              Affordable MTN, Telecel and AirtelTigo data delivered instantly to
              any number. Top up your wallet and never run out of data again.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/bundles" className="btn bg-white px-6 py-3 text-brand-700 hover:bg-brand-50">
                Browse bundles
              </Link>
              <Link
                to="/register"
                className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10"
              >
                Create account
              </Link>
            </div>
          </div>
          <div className="hidden justify-center md:flex">
            <div className="grid w-full max-w-sm grid-cols-2 gap-4">
              {networks.slice(0, 4).map((n) => (
                <div key={n.id} className="rounded-2xl bg-white/10 p-5 backdrop-blur">
                  <NetworkBadge network={n} size="lg" />
                  <p className="mt-3 font-semibold">{n.name}</p>
                  <p className="text-sm text-brand-100">{n.bundleCount} bundles</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-2 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Choose your network</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {networks.map((n) => (
            <Link
              key={n.id}
              to={`/bundles?network=${n.slug}`}
              className="card flex items-center gap-4 p-5 transition hover:shadow-md"
            >
              <NetworkBadge network={n} size="lg" />
              <div>
                <p className="font-semibold text-slate-900">{n.name}</p>
                <p className="text-sm text-slate-500">{n.bundleCount} bundles available</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Popular bundles</h2>
          <Link to="/bundles" className="text-sm font-semibold text-brand-700">
            View all →
          </Link>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((b) => (
              <BundleCard key={b.id} bundle={b} onAdd={handleAdd} onBuy={handleBuy} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
