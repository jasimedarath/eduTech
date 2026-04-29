import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { AuthForm } from "@/components/auth/AuthForm";
import { resolveAppRoute } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export default async function LoginPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(
      await resolveAppRoute(
        supabase,
        user.id,
        (user.user_metadata?.role as string | undefined) ?? null,
      ),
    );
  }

  return (
    <main className="page-shell flex min-h-screen items-center">
      <section className="card mx-auto w-full max-w-md p-6">
        <Logo />
        <h1 className="mt-6 text-3xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-stone-600">Sign in with the account created for you by your platform or institution admin.</p>
        <AuthForm />
      </section>
    </main>
  );
}
