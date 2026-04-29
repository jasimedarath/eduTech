"use client";

import { useEffect, useState } from "react";
import { TenantSnapshot } from "@/lib/types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function TenantListManager({ tenants }: { tenants: TenantSnapshot[] }) {
  const [items, setItems] = useState(tenants);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<TenantSnapshot | null>(null);

  useEffect(() => {
    setItems(tenants);
  }, [tenants]);

  async function updateTenant(id: string, schoolName: string, city: string) {
    setError(null);
    setMessage(null);
    const response = await fetch("/api/super-admin/tenants/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId: id, schoolName, city }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update tenant.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, name: schoolName, city } : item)));
    setMessage("Tenant updated successfully.");
  }

  async function confirmDeleteTenant() {
    if (!pendingDeleteId) return;
    setError(null);
    setMessage(null);
    const response = await fetch("/api/super-admin/tenants/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId: pendingDeleteId }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not delete tenant.");
      setPendingDeleteId(null);
      return;
    }
    setItems((current) => current.filter((item) => item.id !== pendingDeleteId));
    setPendingDeleteId(null);
    setMessage("Tenant deleted successfully.");
  }

  async function confirmStatusChange() {
    if (!pendingStatusChange) return;
    setError(null);
    setMessage(null);
    const nextStatus = !pendingStatusChange.isActive;
    const response = await fetch("/api/super-admin/schools/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId: pendingStatusChange.id, isActive: nextStatus }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update school status.");
      setPendingStatusChange(null);
      return;
    }
    setItems((current) =>
      current.map((item) => (item.id === pendingStatusChange.id ? { ...item, isActive: nextStatus } : item)),
    );
    setPendingStatusChange(null);
    setMessage(nextStatus ? "School enabled successfully." : "School disabled successfully.");
  }

  return (
    <>
      <div className="space-y-3">
        {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
        {items.map((tenant) => (
          <TenantCard
            key={tenant.id}
            tenant={tenant}
            onSave={updateTenant}
            onDelete={() => setPendingDeleteId(tenant.id)}
            onToggleStatus={() => setPendingStatusChange(tenant)}
          />
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete school?"
        description="This will permanently remove the school or institution and related data. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={confirmDeleteTenant}
        onCancel={() => setPendingDeleteId(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingStatusChange)}
        title={pendingStatusChange?.isActive ? "Disable school?" : "Enable school?"}
        description={
          pendingStatusChange?.isActive
            ? "Disabled schools stay in the platform but can be treated as inactive."
            : "This will reactivate the school and mark it as active again."
        }
        confirmLabel={pendingStatusChange?.isActive ? "Disable" : "Enable"}
        confirmTone={pendingStatusChange?.isActive ? "danger" : "primary"}
        onConfirm={confirmStatusChange}
        onCancel={() => setPendingStatusChange(null)}
      />
    </>
  );
}

function TenantCard({
  tenant,
  onSave,
  onDelete,
  onToggleStatus,
}: {
  tenant: TenantSnapshot;
  onSave: (id: string, schoolName: string, city: string) => Promise<void>;
  onDelete: () => void;
  onToggleStatus: () => void;
}) {
  const [schoolName, setSchoolName] = useState(tenant.name);
  const [city, setCity] = useState(tenant.city);

  useEffect(() => {
    setSchoolName(tenant.name);
    setCity(tenant.city);
  }, [tenant.city, tenant.name]);

  return (
    <div className={`rounded-2xl p-3 ${tenant.isActive ? "bg-stone-50" : "border border-amber-200 bg-amber-50/70"}`}>
      <div className="grid gap-3 md:grid-cols-[1fr,180px,auto]">
        <input value={schoolName} onChange={(event) => setSchoolName(event.target.value)} className="rounded-xl border border-stone-200 px-3 py-2" />
        <input value={city} onChange={(event) => setCity(event.target.value)} className="rounded-xl border border-stone-200 px-3 py-2" />
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(tenant.id, schoolName, city)} className="brand-button rounded-xl px-4 py-2 text-sm font-semibold">
            Save
          </button>
          <button type="button" onClick={onToggleStatus} className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700">
            {tenant.isActive ? "Disable" : "Enable"}
          </button>
          <button type="button" onClick={onDelete} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">
            Delete
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm text-stone-500">
        {tenant.adminCount} admins · {tenant.teacherCount} teachers · {tenant.studentCount} students
      </p>
      <p className="mt-1 text-xs font-medium text-stone-500">{tenant.isActive ? "Active" : "Disabled"}</p>
    </div>
  );
}
