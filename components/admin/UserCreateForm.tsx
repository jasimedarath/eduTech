"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type SchoolClassOption = {
  id: string;
  name: string;
  grade?: number;
};

type SchoolSubjectOption = {
  id: string;
  name: string;
};

export function UserCreateForm({
  mode,
  schoolLocked = false,
  schoolId = "",
  classes = [],
  subjects = [],
}: {
  mode: "admin" | "school-user";
  schoolLocked?: boolean;
  schoolId?: string;
  classes?: SchoolClassOption[];
  subjects?: SchoolSubjectOption[];
}) {
  const router = useRouter();
  const [role, setRole] = useState<"teacher" | "student">("teacher");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setLoading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(formElement);
    const payload =
      mode === "admin"
        ? {
            schoolName: String(formData.get("schoolName") || "").trim(),
            city: String(formData.get("city") || "").trim(),
            fullName: String(formData.get("fullName") || "").trim(),
            email: String(formData.get("email") || "").trim().toLowerCase(),
            password: String(formData.get("password") || "").trim() || undefined,
          }
        : {
            fullName: String(formData.get("fullName") || "").trim(),
            email: String(formData.get("email") || "").trim().toLowerCase(),
            role: String(formData.get("role") || "teacher"),
            schoolId: String(formData.get("schoolId") || schoolId).trim(),
            classId: String(formData.get("classId") || "").trim() || undefined,
            classIds: formData.getAll("classIds").map(String).filter(Boolean),
            subjectIds: formData.getAll("subjectIds").map(String).filter(Boolean),
            password: String(formData.get("password") || "").trim() || undefined,
          };

    try {
      const endpoint =
        mode === "admin" ? "/api/super-admin/admins/create" : "/api/admin/users/create";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Could not create user.");
      }

      setMessage(
        result.temporaryPassword
          ? `${result.message ?? "User created successfully."} Temporary password: ${result.temporaryPassword}`
          : result.message ?? "User created successfully.",
      );
      formElement.reset();
      setRole("teacher");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create user.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {mode === "admin" ? (
        <>
          <p className="text-sm font-semibold text-stone-900">Institution details</p>

          <div className="grid gap-3 md:grid-cols-2">
            <input
              name="schoolName"
              required
              placeholder="School or institute name"
              className="rounded-2xl border border-stone-200 px-4 py-3"
            />
            <input
              name="city"
              required
              placeholder="City"
              className="rounded-2xl border border-stone-200 px-4 py-3"
            />
          </div>

          <p className="pt-2 text-sm font-semibold text-stone-900">Primary admin account</p>

          <input
            name="fullName"
            required
            placeholder="Admin full name"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="Admin login email"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
          <input
            name="password"
            type="password"
            minLength={8}
            placeholder="Initial password (optional, min 8 characters)"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
        </>
      ) : (
        <>
          <input
            name="fullName"
            required
            placeholder="Teacher or student full name"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="name@example.com"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
          <div className="grid gap-3 md:grid-cols-2">
            <select
              name="role"
              value={role}
              onChange={(event) => setRole(event.target.value as "teacher" | "student")}
              className="rounded-2xl border border-stone-200 px-4 py-3"
            >
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
            </select>
            {role === "student" ? (
              classes.length ? (
                <select
                  name="classId"
                  defaultValue=""
                  required
                  className="rounded-2xl border border-stone-200 px-4 py-3"
                >
                  <option value="" disabled>
                    Select class
                  </option>
                  {classes.map((classItem) => (
                    <option key={classItem.id} value={classItem.id}>
                      {classItem.grade ? `${classItem.name} (Grade ${classItem.grade})` : classItem.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Add classes on the School page before creating students.
                </div>
              )
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-600">
                Select one or more classes and subjects below for this teacher.
              </div>
            )}
          </div>
          {role === "teacher" ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-stone-200 p-4">
                <p className="text-sm font-semibold text-stone-900">Assign classes</p>
                {classes.length ? (
                  <div className="mt-3 grid gap-2">
                    {classes.map((classItem) => (
                      <label
                        key={classItem.id}
                        className="flex min-h-12 items-center gap-3 rounded-xl border border-stone-200 px-3 py-3 text-sm text-stone-700"
                      >
                        <input type="checkbox" name="classIds" value={classItem.id} className="h-4 w-4" />
                        <span>{classItem.grade ? `${classItem.name} (Grade ${classItem.grade})` : classItem.name}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-amber-800">Add classes on the School page before creating teachers.</p>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 p-4">
                <p className="text-sm font-semibold text-stone-900">Assign subjects</p>
                {subjects.length ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {subjects.map((subjectItem) => (
                      <label
                        key={subjectItem.id}
                        className="flex min-h-12 items-center gap-3 rounded-xl border border-stone-200 px-3 py-3 text-sm text-stone-700"
                      >
                        <input type="checkbox" name="subjectIds" value={subjectItem.id} className="h-4 w-4" />
                        <span>{subjectItem.name}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-amber-800">Add subjects on the School page before creating teachers.</p>
                )}
              </div>
            </div>
          ) : null}
          <input
            name="password"
            type="password"
            minLength={8}
            placeholder="Initial password (optional, min 8 characters)"
            className="w-full rounded-2xl border border-stone-200 px-4 py-3"
          />
          {schoolLocked ? <input type="hidden" name="schoolId" value={schoolId} /> : null}
        </>
      )}

      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <button type="submit" disabled={loading} className="brand-button w-full rounded-2xl px-4 py-3 font-semibold disabled:opacity-70">
        {loading ? "Creating..." : mode === "admin" ? "Create institution and admin" : "Create teacher or student"}
      </button>
    </form>
  );
}
