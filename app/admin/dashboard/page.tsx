import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { StatCard } from "@/components/teacher/StatCard";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getAdminDashboardData } from "@/lib/tenant-data";

export default async function AdminDashboardPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "admin" && profile?.role !== "super_admin") {
    redirect("/login");
  }

  const dashboard = profile?.school_id
    ? await getAdminDashboardData(profile.school_id)
    : { stats: [], teachers: [] };

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Admin dashboard</p>
            <h1 className="section-title mt-2">School-wide visibility and control</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: {profile.role === "super_admin" ? "Super Admin" : "Institution Admin"}</p>
          </div>
          <SignOutButton />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {dashboard.stats.map((item) => (
            <StatCard key={item.label} label={item.label} value={item.value} hint={item.hint} />
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-4">
            <h2 className="text-lg font-semibold">Teacher usage overview</h2>
            <div className="mt-3 space-y-3">
              {dashboard.teachers.length ? (
                dashboard.teachers.map((teacher) => (
                  <div key={teacher.id} className="rounded-2xl bg-stone-50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">{teacher.name}</p>
                      <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                        {teacher.tokensUsed.toLocaleString()} tokens
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-stone-500">
                      {teacher.subject} · {teacher.classes} classes · {teacher.students} students
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-500">No teacher activity is available for this school yet.</p>
              )}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-lg font-semibold">Institution admin capabilities</h2>
            <div className="mt-3 space-y-3 text-sm text-stone-600">
              <p>Create teacher and student users inside your institution.</p>
              <p>Review token usage, AI requests, classes, and learning progress.</p>
              <p>Update school details without changing basic account identifiers like username/email.</p>
            </div>
          </div>
        </div>
      </section>
      <AdminNav />
    </main>
  );
}
