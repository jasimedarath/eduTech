import { redirect } from "next/navigation";
import { SuperAdminNav } from "@/components/admin/SuperAdminNav";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getLiveTeachersAcrossTenants } from "@/lib/tenant-data";

export default async function SuperAdminTeachersPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "super_admin") redirect("/login");

  const teachers = await getLiveTeachersAcrossTenants();

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Teacher oversight</p>
            <h1 className="section-title mt-2">Teachers across all tenants</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: Super Admin</p>
          </div>
          <SignOutButton />
        </div>

        <div className="card p-4">
          <div className="space-y-3">
            {teachers.length ? (
              teachers.map((teacher) => (
                <div key={teacher.id} className="rounded-2xl bg-stone-50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{teacher.name}</p>
                      <p className="mt-1 text-sm text-stone-500">{teacher.email}</p>
                      <p className="mt-1 text-sm text-stone-600">{teacher.schoolName}</p>
                    </div>
                    <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                      {teacher.tokensUsed.toLocaleString()} tokens
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-stone-500">
                    {teacher.classes} classes · {teacher.students} students
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-stone-500">No teacher accounts have been created yet.</p>
            )}
          </div>
        </div>
      </section>
      <SuperAdminNav />
    </main>
  );
}
