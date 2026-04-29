"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { resolveAppRoute } from "@/lib/auth";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseProviderFlag(value: string | undefined, fallback: boolean) {
  if (value == null || value === "") return fallback;
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "on";
}

function mapAuthError(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email or password is incorrect.";
  }

  if (normalized.includes("email address") && normalized.includes("invalid")) {
    return "Please enter a valid email address in the format name@example.com.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email from your inbox before logging in.";
  }

  return message;
}

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const emailEnabled = parseProviderFlag(process.env.NEXT_PUBLIC_ENABLE_EMAIL_LOGIN, true);
  const googleEnabled = parseProviderFlag(process.env.NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN, true);
  const hasAnyProvider = emailEnabled || googleEnabled;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(searchParams.get("disabled") === "1" ? "This account has been disabled. Please contact your school administrator." : null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailEnabled) {
      setError("Email login is disabled for this deployment.");
      return;
    }
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(form.get("password") || "");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address in the format name@example.com.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;
      if (!data.user) throw new Error("We could not find your account session.");

      const nextRoute = await resolveAppRoute(
        supabase,
        data.user.id,
        (data.user.user_metadata?.role as string | undefined) ?? null,
      );

      if (nextRoute === "/login?disabled=1") {
        await supabase.auth.signOut();
        setError("This account has been disabled. Please contact your school administrator.");
        setLoading(false);
        return;
      }

      router.replace(nextRoute);
      router.refresh();
    } catch (authError) {
      const rawMessage =
        authError instanceof Error ? authError.message : "Could not complete sign-in.";
      setError(mapAuthError(rawMessage));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (!googleEnabled) {
      setError("Google login is disabled for this deployment.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: googleError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (googleError) throw googleError;
    } catch (googleAuthError) {
      setLoading(false);
      const rawMessage =
        googleAuthError instanceof Error
          ? googleAuthError.message
          : "Google sign-in could not start.";
      setError(mapAuthError(rawMessage));
    }
  }

  return (
    <>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-stone-50 px-4 py-3 text-sm text-stone-600">
        Accounts are created by the platform super admin or your institution admin. Use the login details shared with you.
      </div>

      {emailEnabled ? (
        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3"
              placeholder="name@example.com"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Password</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3"
              placeholder="Enter your password"
            />
          </label>

          {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="brand-button w-full rounded-2xl px-4 py-3 font-semibold disabled:opacity-70"
          >
            {loading ? "Please wait..." : "Continue with Email"}
          </button>
        </form>
      ) : null}

      {!emailEnabled && error ? <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      {googleEnabled ? (
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className={`${emailEnabled ? "mt-3" : "mt-6"} w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 font-semibold disabled:opacity-70`}
        >
          Continue with Google
        </button>
      ) : null}

      {!hasAnyProvider ? (
        <p className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No login providers are enabled. Set `NEXT_PUBLIC_ENABLE_EMAIL_LOGIN` or `NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN` in your environment.
        </p>
      ) : null}
    </>
  );
}
