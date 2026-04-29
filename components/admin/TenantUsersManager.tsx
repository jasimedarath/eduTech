"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type ManagedUser = {
  id: string;
  fullName: string;
  email: string;
  role: "teacher" | "student";
  subtitle: string;
  isActive: boolean;
};

export function TenantUsersManager({
  title,
  users,
}: {
  title: string;
  users: ManagedUser[];
}) {
  const [items, setItems] = useState(users);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ManagedUser | null>(null);
  const [pendingStatus, setPendingStatus] = useState<ManagedUser | null>(null);

  useEffect(() => {
    setItems(users);
  }, [users]);

  async function updateUser(id: string, fullName: string) {
    setError(null);
    setMessage(null);
    const response = await fetch("/api/admin/users/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id, fullName }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update user.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, fullName } : item)));
    setMessage("User updated successfully.");
  }

  async function confirmDeleteUser() {
    if (!pendingDelete) return;
    setError(null);
    setMessage(null);
    const response = await fetch("/api/admin/users/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: pendingDelete.id }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not delete user.");
      setPendingDelete(null);
      return;
    }
    setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
    setMessage("User deleted successfully.");
  }

  async function confirmStatusChange() {
    if (!pendingStatus) return;
    setError(null);
    setMessage(null);
    const nextStatus = !pendingStatus.isActive;
    const response = await fetch("/api/admin/users/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: pendingStatus.id, isActive: nextStatus }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update user status.");
      setPendingStatus(null);
      return;
    }
    setItems((current) =>
      current.map((item) => (item.id === pendingStatus.id ? { ...item, isActive: nextStatus } : item)),
    );
    setPendingStatus(null);
    setMessage(nextStatus ? "User enabled successfully." : "User disabled successfully.");
  }

  return (
    <>
      <div className="card p-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {error ? <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
        <div className="mt-3 space-y-3">
          {items.map((user) => (
            <ManagedUserCard
              key={user.id}
              user={user}
              onSave={updateUser}
              onDelete={() => setPendingDelete(user)}
              onToggleStatus={() => setPendingStatus(user)}
            />
          ))}
          {items.length === 0 ? <p className="text-sm text-stone-500">No users yet.</p> : null}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete ${pendingDelete?.role ?? "user"}?`}
        description="This will permanently remove the account from this school. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={confirmDeleteUser}
        onCancel={() => setPendingDelete(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title={pendingStatus?.isActive ? `Disable ${pendingStatus.role}?` : `Enable ${pendingStatus?.role ?? "user"}?`}
        description={
          pendingStatus?.isActive
            ? "This account will no longer be able to use EquipAI until it is enabled again."
            : "This account will be re-enabled and can sign in again."
        }
        confirmLabel={pendingStatus?.isActive ? "Disable" : "Enable"}
        confirmTone={pendingStatus?.isActive ? "danger" : "primary"}
        onConfirm={confirmStatusChange}
        onCancel={() => setPendingStatus(null)}
      />
    </>
  );
}

function ManagedUserCard({
  user,
  onSave,
  onDelete,
  onToggleStatus,
}: {
  user: ManagedUser;
  onSave: (id: string, fullName: string) => Promise<void>;
  onDelete: () => void;
  onToggleStatus: () => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);

  useEffect(() => {
    setFullName(user.fullName);
  }, [user.fullName]);

  return (
    <div className={`rounded-2xl p-3 ${user.isActive ? "bg-stone-50" : "border border-amber-200 bg-amber-50/70"}`}>
      <div className="grid gap-3 md:grid-cols-[1fr,auto]">
        <div>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} className="w-full rounded-xl border border-stone-200 px-3 py-2" />
          <p className="mt-2 text-sm text-stone-500">{user.email}</p>
          <p className="mt-1 text-sm text-stone-600">{user.subtitle}</p>
          <p className="mt-1 text-xs font-medium text-stone-500">{user.isActive ? "Active" : "Disabled"}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(user.id, fullName)} className="brand-button rounded-xl px-4 py-2 text-sm font-semibold">
            Save
          </button>
          <button type="button" onClick={onToggleStatus} className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700">
            {user.isActive ? "Disable" : "Enable"}
          </button>
          <button type="button" onClick={onDelete} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
