"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type SchoolClassItem = {
  id: string;
  name: string;
  grade: number;
};

export function SchoolClassesManager({
  schoolId,
  classes,
}: {
  schoolId: string;
  classes: SchoolClassItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(classes);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SchoolClassItem | null>(null);

  useEffect(() => {
    setItems(classes);
  }, [classes]);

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
      grade: Number(formData.get("grade") || 0),
    };

    try {
      const response = await fetch("/api/admin/school/classes/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not create class.");

      setMessage("Class added successfully.");
      form.reset();
      router.refresh();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create class.");
    } finally {
      setLoading(false);
    }
  }

  async function updateClass(classId: string, name: string, grade: number) {
    setMessage(null);
    setError(null);
    const response = await fetch("/api/admin/school/classes/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId, classId, name, grade }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not update class.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === classId ? { ...item, name, grade } : item)));
    setMessage("Class updated successfully.");
  }

  async function confirmDeleteClass() {
    if (!pendingDelete) return;
    setMessage(null);
    setError(null);
    const response = await fetch("/api/admin/school/classes/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId, classId: pendingDelete.id }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Could not delete class.");
      setPendingDelete(null);
      return;
    }
    setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
    setMessage("Class deleted successfully.");
    router.refresh();
  }

  return (
    <>
      <div className="card p-4">
        <h2 className="text-lg font-semibold">Classes and divisions</h2>
        <p className="mt-1 text-sm text-stone-500">Add each class or division once, then assign them to teachers and students.</p>

        <form className="mt-4 grid gap-3 md:grid-cols-[1fr,160px,auto]" onSubmit={handleCreate}>
          <input
            name="name"
            required
            placeholder="Class name e.g. 7B"
            className="rounded-2xl border border-stone-200 px-4 py-3"
          />
          <select name="grade" required defaultValue="" className="rounded-2xl border border-stone-200 px-4 py-3">
            <option value="" disabled>
              Grade
            </option>
            <option value="6">Grade 6</option>
            <option value="7">Grade 7</option>
            <option value="8">Grade 8</option>
          </select>
          <button type="submit" disabled={loading} className="brand-button rounded-2xl px-4 py-3 font-semibold disabled:opacity-70">
            {loading ? "Adding..." : "Add class"}
          </button>
        </form>

        {error ? <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

        <div className="mt-4 space-y-3">
          {items.length ? (
            items.map((item) => (
              <EditableClassRow key={item.id} item={item} onSave={updateClass} onDelete={() => setPendingDelete(item)} />
            ))
          ) : (
            <p className="text-sm text-stone-500">No classes added yet.</p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete class?"
        description="Students in this class and teacher assignments linked to it will be removed with the class."
        confirmLabel="Delete"
        onConfirm={confirmDeleteClass}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}

function EditableClassRow({
  item,
  onSave,
  onDelete,
}: {
  item: SchoolClassItem;
  onSave: (classId: string, name: string, grade: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [grade, setGrade] = useState(String(item.grade));

  useEffect(() => {
    setName(item.name);
    setGrade(String(item.grade));
  }, [item.grade, item.name]);

  return (
    <div className="rounded-2xl bg-stone-50 p-3">
      <div className="grid gap-3 md:grid-cols-[1fr,140px,auto]">
        <input value={name} onChange={(event) => setName(event.target.value)} className="rounded-xl border border-stone-200 px-3 py-2" />
        <select value={grade} onChange={(event) => setGrade(event.target.value)} className="rounded-xl border border-stone-200 px-3 py-2">
          <option value="6">Grade 6</option>
          <option value="7">Grade 7</option>
          <option value="8">Grade 8</option>
        </select>
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(item.id, name.trim(), Number(grade))} className="brand-button rounded-xl px-4 py-2 text-sm font-semibold">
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
