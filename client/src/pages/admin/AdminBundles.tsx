import { FormEvent, useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { AdminBundle, Network } from "../../api/types";
import { Modal } from "../../components/Modal";
import { Spinner } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";
import { categoryClass, formatCurrency, formatData } from "../../lib/format";

const categories = ["DAILY", "WEEKLY", "MONTHLY", "UNLIMITED", "SOCIAL"];

interface FormState {
  id?: string;
  networkId: string;
  name: string;
  category: string;
  dataAmountMb: string;
  validityDays: string;
  price: string;
  description: string;
  isPopular: boolean;
  isActive: boolean;
}

const emptyForm = (networkId: string): FormState => ({
  networkId,
  name: "",
  category: "DAILY",
  dataAmountMb: "1024",
  validityDays: "7",
  price: "5",
  description: "",
  isPopular: false,
  isActive: true,
});

export function AdminBundles() {
  const [bundles, setBundles] = useState<AdminBundle[]>([]);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm(""));
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  function load() {
    Promise.all([
      api.get<{ data: AdminBundle[] }>("/admin/bundles"),
      api.get<{ data: Network[] }>("/networks"),
    ])
      .then(([b, n]) => {
        setBundles(b.data.data);
        setNetworks(n.data.data);
      })
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, [notify]);

  function openCreate() {
    setForm(emptyForm(networks[0]?.id ?? ""));
    setModalOpen(true);
  }

  function openEdit(b: AdminBundle) {
    setForm({
      id: b.id,
      networkId: b.networkId,
      name: b.name,
      category: b.category,
      dataAmountMb: String(b.dataAmountMb),
      validityDays: String(b.validityDays),
      price: String(b.price),
      description: b.description ?? "",
      isPopular: b.isPopular,
      isActive: b.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      networkId: form.networkId,
      name: form.name,
      category: form.category,
      dataAmountMb: Number(form.dataAmountMb),
      validityDays: Number(form.validityDays),
      price: Number(form.price),
      description: form.description || undefined,
      isPopular: form.isPopular,
      isActive: form.isActive,
    };
    try {
      if (form.id) {
        await api.patch(`/admin/bundles/${form.id}`, payload);
        notify("Bundle updated", "success");
      } else {
        await api.post("/admin/bundles", payload);
        notify("Bundle created", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      notify(apiError(err, "Save failed"), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(b: AdminBundle) {
    if (!confirm(`Delete "${b.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/bundles/${b.id}`);
      notify("Bundle deleted", "success");
      load();
    } catch (err) {
      notify(apiError(err, "Delete failed"), "error");
    }
  }

  if (loading) return <Spinner label="Loading bundles..." />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Bundles ({bundles.length})
        </h2>
        <button className="btn-primary" onClick={openCreate}>
          + New bundle
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Network</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bundles.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {b.name}
                  {b.isPopular && (
                    <span className="badge ml-2 bg-amber-100 text-amber-700">Popular</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{b.network.name}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${categoryClass(b.category)}`}>{b.category}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{formatData(b.dataAmountMb)}</td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(b.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      b.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {b.isActive ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-ghost px-2 py-1" onClick={() => openEdit(b)}>
                    Edit
                  </button>
                  <button
                    className="btn-ghost px-2 py-1 text-red-600"
                    onClick={() => handleDelete(b)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        title={form.id ? "Edit bundle" : "New bundle"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Network</label>
              <select
                className="input"
                value={form.networkId}
                onChange={(e) => setForm({ ...form, networkId: e.target.value })}
                required
              >
                {networks.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Data (MB)</label>
              <input
                type="number"
                className="input"
                value={form.dataAmountMb}
                onChange={(e) => setForm({ ...form, dataAmountMb: e.target.value })}
                min="0"
                required
              />
            </div>
            <div>
              <label className="label">Validity (days)</label>
              <input
                type="number"
                className="input"
                value={form.validityDays}
                onChange={(e) => setForm({ ...form, validityDays: e.target.value })}
                min="1"
                required
              />
            </div>
            <div>
              <label className="label">Price (₵)</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                min="0"
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isPopular}
                onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                className="accent-brand-600"
              />
              Popular
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-brand-600"
              />
              Active
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save bundle"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
