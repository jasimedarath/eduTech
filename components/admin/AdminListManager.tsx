"use client";

import { useEffect, useState } from "react";
import { AdminSnapshot } from "@/lib/types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function AdminListManager({ admins }: { admins: AdminSnapshot[] }) {
  const [items, setItems] = useState(admins);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setItems(admins);
  }, [admins]);

  async function updateAdmin(id: string, fullName: string) {
    setError(null);
    setMessage(null);
    const response = await fetch("/api/super-admin/admins/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminUserId: id, fullName }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update admin.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, name: fullName } : item)));
    setMessage("Admin updated successfully.");
  }

  async function confirmDeleteAdmin() {
    if (!pendingDeleteId) return;
    setError(null);
    setMessage(null);
    const response = await fetch("/api/super-admin/admins/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminUserId: pendingDeleteId }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not delete admin.");
      setPendingDeleteId(null);
      return;
    }
    setItems((current) => current.filter((item) => item.id !== pendingDeleteId));
    setPendingDeleteId(null);
    setMessage("Admin deleted successfully.");
  }

  return (
    <>
      <div className="space-y-3">
        {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
        {items.map((admin) => (
          <AdminCard key={admin.id} admin={admin} onSave={updateAdmin} onDelete={() => setPendingDeleteId(admin.id)} />
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete admin?"
        description="This will remove the admin account from the platform. The action cannot be undone."
        confirmLabel="Delete"
        onConfirm={confirmDeleteAdmin}
        onCancel={() => setPendingDeleteId(null)}
      />
    </>
  );
}

function AdminCard({
  admin,
  onSave,
  onDelete,
}: {
  admin: AdminSnapshot;
  onSave: (id: string, fullName: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [fullName, setFullName] = useState(admin.name);

  useEffect(() => {
    setFullName(admin.name);
  }, [admin.name]);

  return (
    <div className="rounded-2xl bg-stone-50 p-3">
      <div className="grid gap-3 md:grid-cols-[1fr,auto]">
        <div>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} className="w-full rounded-xl border border-stone-200 px-3 py-2" />
          <p className="mt-2 text-sm text-stone-500">{admin.scope}</p>
          <p className="mt-1 text-sm text-stone-600">
            {admin.teachersManaged} teachers · {admin.studentsManaged} students
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(admin.id, fullName)} className="brand-button rounded-xl px-4 py-2 text-sm font-semibold">
            Save
          </button>
          <button type="button" onClick={onDelete} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
