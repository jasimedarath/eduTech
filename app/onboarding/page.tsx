import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/auth/OnboardingForm";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { resolveAppRoute } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Role } from "@/lib/types";

export default async function OnboardingPage({ searchParams }: { searchParams: { role?: string } }) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: existingProfile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: Role }>();

  if (existingProfile?.role) {
    redirect(await resolveAppRoute(supabase, user.id, existingProfile.role));
  }

  const role = searchParams.role === "teacher" ? "teacher" : "student";

  return (
    <main className="page-shell">
      <section className="card mx-auto max-w-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">{role} onboarding</p>
            <h1 className="mt-3 text-3xl font-semibold">
              {role === "teacher" ? "Create your school and class" : "Join your class with a code"}
            </h1>
          </div>
          <SignOutButton />
        </div>
        <OnboardingForm defaultRole={role} email={user.email ?? ""} userId={user.id} />
      </section>
    </main>
  );
}
