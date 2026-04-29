"use client";

import { FormEvent, useState } from "react";

export function TenantProfileForm({
  schoolId,
  adminName,
  adminEmail,
  schoolName,
  city,
}: {
  schoolId: string;
  adminName: string;
  adminEmail: string;
  schoolName: string;
  city: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      schoolId,
      schoolName: String(formData.get("schoolName") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      fullName: String(formData.get("fullName") || "").trim(),
    };

    try {
      const response = await fetch("/api/admin/tenant/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Could not update school.");
      }

      setMessage("School profile updated successfully.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not update school.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <input name="fullName" defaultValue={adminName} required className="w-full rounded-2xl border border-stone-200 px-4 py-3" />
      <input value={adminEmail} readOnly className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-500" />
      <div className="grid gap-3 md:grid-cols-2">
        <input name="schoolName" defaultValue={schoolName} required className="rounded-2xl border border-stone-200 px-4 py-3" />
        <input name="city" defaultValue={city} required className="rounded-2xl border border-stone-200 px-4 py-3" />
      </div>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
      <button type="submit" disabled={loading} className="brand-button w-full rounded-2xl px-4 py-3 font-semibold disabled:opacity-70">
        {loading ? "Saving..." : "Update school profile"}
      </button>
    </form>
  );
}
