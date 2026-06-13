import { FormEvent, useEffect, useState } from "react";
import { api, apiError } from "../../api/client";
import type { AdminNetwork } from "../../api/types";
import { Modal } from "../../components/Modal";
import { NetworkBadge } from "../../components/NetworkBadge";
import { Spinner } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

interface FormState {
  id?: string;
  name: string;
  slug: string;
  code: string;
  color: string;
  logoText: string;
  isActive: boolean;
}

const emptyForm: FormState = {
  name: "",
  slug: "",
  code: "",
  color: "#2563eb",
  logoText: "",
  isActive: true,
};

export function AdminNetworks() {
  const [networks, setNetworks] = useState<AdminNetwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  function load() {
    api
      .get<{ data: AdminNetwork[] }>("/admin/networks")
      .then((r) => setNetworks(r.data.data))
      .catch((e) => notify(apiError(e), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, [notify]);

  function openCreate() {
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(n: AdminNetwork) {
    setForm({
      id: n.id,
      name: n.name,
      slug: n.slug,
      code: n.code ?? "",
      color: n.color,
      logoText: n.logoText ?? "",
      isActive: n.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      slug: form.slug,
      code: form.code || undefined,
      color: form.color,
      logoText: form.logoText || undefined,
      isActive: form.isActive,
    };
    try {
      if (form.id) {
        await api.patch(`/admin/networks/${form.id}`, payload);
        notify("Network updated", "success");
      } else {
        await api.post("/admin/networks", payload);
        notify("Network created", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      notify(apiError(err, "Save failed"), "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading networks..." />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Networks ({networks.length})
        </h2>
        <button className="btn-primary" onClick={openCreate}>
          + New network
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {networks.map((n) => (
          <div key={n.id} className="card p-5">
            <div className="flex items-center gap-3">
              <NetworkBadge network={n} size="lg" />
              <div className="flex-1">
                <p className="font-semibold text-slate-900">{n.name}</p>
                <p className="text-sm text-slate-500">/{n.slug}</p>
              </div>
              <span
                className={`badge ${
                  n.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
                }`}
              >
                {n.isActive ? "Active" : "Hidden"}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">{n._count.bundles} bundles</span>
              <button className="btn-ghost px-2 py-1" onClick={() => openEdit(n)}>
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        title={form.id ? "Edit network" : "New network"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Slug</label>
              <input
                className="input"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                placeholder="mtn"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Code</label>
              <input
                className="input"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="MTN"
              />
            </div>
            <div>
              <label className="label">Logo text</label>
              <input
                className="input"
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                placeholder="MTN"
                maxLength={4}
              />
            </div>
            <div>
              <label className="label">Color</label>
              <input
                type="color"
                className="input h-[42px] p-1"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-brand-600"
            />
            Active
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save network"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
