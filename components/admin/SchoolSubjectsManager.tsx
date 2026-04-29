"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type SchoolSubjectItem = {
  id: string;
  name: string;
};

export function SchoolSubjectsManager({
  schoolId,
  subjects,
}: {
  schoolId: string;
  subjects: SchoolSubjectItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(subjects);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SchoolSubjectItem | null>(null);

  useEffect(() => {
    setItems(subjects);
  }, [subjects]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(form);
    const payload = {
      schoolId,
      name: String(formData.get("name") || "").trim(),
    };

    try {
      const response = await fetch("/api/admin/school/subjects/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not create subject.");

      setMessage("Subject added successfully.");
      form.reset();
      router.refresh();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create subject.");
    } finally {
      setLoading(false);
    }
  }

  async function updateSubject(subjectId: string, name: string) {
    setMessage(null);
    setError(null);
    const response = await fetch("/api/admin/school/subjects/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId, subjectId, name }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update subject.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === subjectId ? { ...item, name } : item)));
    setMessage("Subject updated successfully.");
  }

  async function confirmDeleteSubject() {
    if (!pendingDelete) return;
    setMessage(null);
    setError(null);
    const response = await fetch("/api/admin/school/subjects/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId, subjectId: pendingDelete.id }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not delete subject.");
      setPendingDelete(null);
      return;
    }
    setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
    setMessage("Subject deleted successfully.");
    router.refresh();
  }

  return (
    <>
      <div className="card p-4">
        <h2 className="text-lg font-semibold">Subjects</h2>
        <p className="mt-1 text-sm text-stone-500">These subjects will be available when assigning a teacher.</p>

        <form className="mt-4 grid gap-3 md:grid-cols-[1fr,auto]" onSubmit={handleCreate}>
          <input
            name="name"
            required
            placeholder="Subject name e.g. Mathematics"
            className="rounded-2xl border border-stone-200 px-4 py-3"
          />
          <button type="submit" disabled={loading} className="brand-button rounded-2xl px-4 py-3 font-semibold disabled:opacity-70">
            {loading ? "Adding..." : "Add subject"}
          </button>
        </form>

        {error ? <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

        <div className="mt-4 space-y-3">
          {items.length ? (
            items.map((item) => (
              <EditableSubjectRow key={item.id} item={item} onSave={updateSubject} onDelete={() => setPendingDelete(item)} />
            ))
          ) : (
            <p className="text-sm text-stone-500">No subjects added yet.</p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete subject?"
        description="Teachers assigned to this subject will lose that subject assignment."
        confirmLabel="Delete"
        onConfirm={confirmDeleteSubject}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}

function EditableSubjectRow({
  item,
  onSave,
  onDelete,
}: {
  item: SchoolSubjectItem;
  onSave: (subjectId: string, name: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [name, setName] = useState(item.name);

  useEffect(() => {
    setName(item.name);
  }, [item.name]);

  return (
    <div className="rounded-2xl bg-stone-50 p-3">
      <div className="grid gap-3 md:grid-cols-[1fr,auto]">
        <input value={name} onChange={(event) => setName(event.target.value)} className="rounded-xl border border-stone-200 px-3 py-2" />
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(item.id, name.trim())} className="brand-button rounded-xl px-4 py-2 text-sm font-semibold">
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
