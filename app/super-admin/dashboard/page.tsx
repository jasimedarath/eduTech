import { redirect } from "next/navigation";
import { SuperAdminNav } from "@/components/admin/SuperAdminNav";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { StatCard } from "@/components/teacher/StatCard";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getSuperAdminDashboardData } from "@/lib/tenant-data";

export default async function SuperAdminDashboardPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "super_admin") redirect("/login");

  const dashboard = await getSuperAdminDashboardData();

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Super admin</p>
            <h1 className="section-title mt-2">Platform-level control center</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: Super Admin</p>
          </div>
          <SignOutButton />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {dashboard.stats.map((item) => (
            <StatCard key={item.label} label={item.label} value={item.value} hint={item.hint} />
          ))}
        </div>

        <div className="card p-4">
          <h2 className="text-lg font-semibold">Admin network</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {dashboard.admins.map((admin) => (
              <div key={admin.id} className="rounded-2xl bg-stone-50 p-3">
                <p className="font-medium">{admin.name}</p>
                <p className="mt-1 text-sm text-stone-500">{admin.scope}</p>
                <p className="mt-2 text-sm text-stone-600">
                  {admin.teachersManaged} teachers · {admin.studentsManaged} students
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <SuperAdminNav />
    </main>
  );
}
