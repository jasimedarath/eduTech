import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { TenantUsersManager } from "@/components/admin/TenantUsersManager";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getLiveTenantUsers } from "@/lib/tenant-data";

export default async function AdminTeachersPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) {
    redirect("/login");
  }

  const tenantUsers = profile.school_id
    ? await getLiveTenantUsers(profile.school_id)
    : { teachers: [], students: [] };

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Teacher management</p>
            <h1 className="section-title mt-2">Teachers in this school</h1>
            <p className="mt-2 text-sm text-stone-500">
              Logged in role: {profile.role === "super_admin" ? "Super Admin" : "Institution Admin"}
            </p>
          </div>
          <SignOutButton />
        </div>

        <TenantUsersManager
          title="Teachers"
          users={tenantUsers.teachers.map((teacher) => ({
            id: teacher.id,
            fullName: teacher.full_name,
            email: teacher.email,
            role: "teacher" as const,
            isActive: teacher.is_active ?? true,
            subtitle: `${teacher.tokensUsed.toLocaleString()} tokens used`,
          }))}
        />
      </section>
      <AdminNav />
    </main>
  );
}
