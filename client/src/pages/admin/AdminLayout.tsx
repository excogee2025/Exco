import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/bundles", label: "Bundles", icon: "📦" },
  { to: "/admin/networks", label: "Networks", icon: "📡" },
  { to: "/admin/orders", label: "Orders", icon: "🧾" },
  { to: "/admin/users", label: "Users", icon: "👥" },
  { to: "/admin/transactions", label: "Transactions", icon: "💳" },
];

export function AdminLayout() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Admin console</h1>
        <p className="text-sm text-slate-500">Manage your data bundle store.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="card flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <span>{l.icon}</span>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <section>
          <Outlet />
        </section>
      </div>
    </div>
  );
}
