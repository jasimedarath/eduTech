"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { Role } from "@/lib/types";

function getReadableError(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return "Could not finish onboarding.";
}

export function OnboardingForm({
  defaultRole,
  email,
  userId,
}: {
  defaultRole: Role;
  email: string;
  userId: string;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [role, setRole] = useState<Role>(defaultRole);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    try {
      if (role === "teacher") {
        const fullName = String(form.get("fullName") || "").trim();
        const schoolName = String(form.get("schoolName") || "").trim();
        const city = String(form.get("city") || "").trim();
        const className = String(form.get("className") || "").trim();
        const subject = String(form.get("subject") || "").trim();
        const grade = Number(form.get("grade"));

        if (!fullName || !schoolName || !city || !className || !subject || !grade) {
          throw new Error("Please fill all teacher onboarding fields.");
        }

        const { error: userError } = await supabase.from("users").upsert({
          id: userId,
          email,
          full_name: fullName,
          role: "teacher",
        });
        if (userError) throw userError;

        const { data: school, error: schoolError } = await supabase
          .from("schools")
          .insert({ name: schoolName, city })
          .select("id")
          .single();
        if (schoolError) throw schoolError;

        const { error: classError } = await supabase.from("classes").insert({
          name: className,
          subject,
          grade,
          teacher_id: userId,
          school_id: school.id,
          join_code: "",
        });
        if (classError) throw classError;

        router.replace("/teacher/dashboard");
        router.refresh();
        return;
      }

      const fullName = String(form.get("fullName") || "").trim();
      const joinCode = String(form.get("joinCode") || "").trim().toUpperCase();

      if (!fullName) {
        throw new Error("Please enter the student's full name.");
      }

      if (joinCode.length !== 6) {
        throw new Error("Class join code must be exactly 6 characters.");
      }

      const { error: userError } = await supabase.from("users").upsert({
        id: userId,
        email,
        full_name: fullName,
        role: "student",
      });
      if (userError) throw userError;

      const { data: klass, error: classLookupError } = await supabase
        .from("classes")
        .select("id")
        .eq("join_code", joinCode)
        .single();
      if (classLookupError) throw new Error("That class join code could not be found.");

      const { error: enrollmentError } = await supabase.from("class_enrollments").insert({
        class_id: klass.id,
        student_id: userId,
      });
      if (enrollmentError) throw enrollmentError;

      router.replace("/student/topics");
      router.refresh();
    } catch (submitError) {
      setError(getReadableError(submitError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="mt-6" onSubmit={handleSubmit}>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setRole("teacher")}
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
            role === "teacher"
              ? "border-[var(--primary-dark)] bg-[var(--primary-soft)] text-[var(--primary-dark)]"
              : "border-stone-200 bg-white"
          }`}
        >
          Teacher
        </button>
        <button
          type="button"
          onClick={() => setRole("student")}
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
            role === "student"
              ? "border-[var(--primary-dark)] bg-[var(--primary-soft)] text-[var(--primary-dark)]"
              : "border-stone-200 bg-white"
          }`}
        >
          Student
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {role === "teacher" ? (
          <>
            <input name="fullName" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="Full name" autoComplete="name" />
            <input name="schoolName" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="School name" autoComplete="organization" />
            <input name="city" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="City" autoComplete="address-level2" />
            <input name="className" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="Class name e.g. 7B Science" />
            <input name="subject" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="Subject" />
            <select name="grade" required className="rounded-2xl border border-stone-200 px-4 py-3">
              <option value="6">Grade 6</option>
              <option value="7">Grade 7</option>
              <option value="8">Grade 8</option>
            </select>
          </>
        ) : (
          <>
            <input name="fullName" required className="rounded-2xl border border-stone-200 px-4 py-3" placeholder="Full name" autoComplete="name" />
            <input
              name="joinCode"
              required
              maxLength={6}
              className="rounded-2xl border border-stone-200 px-4 py-3 uppercase"
              placeholder="6-digit class join code"
              inputMode="text"
            />
          </>
        )}
      </div>

      {error ? <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="brand-button mt-6 inline-flex w-full justify-center rounded-2xl px-5 py-3 font-semibold disabled:opacity-70"
      >
        {loading ? "Saving..." : "Finish onboarding"}
      </button>
    </form>
  );
}
