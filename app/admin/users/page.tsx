import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { UserCreateForm } from "@/components/admin/UserCreateForm";
import { TenantUsersManager } from "@/components/admin/TenantUsersManager";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getLiveTenantUsers, getSchoolClasses, getSchoolSubjects } from "@/lib/tenant-data";

export default async function AdminUsersPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) {
    redirect("/login");
  }

  const tenantUsers = profile.school_id
    ? await getLiveTenantUsers(profile.school_id)
    : { teachers: [], students: [] };
  const schoolClasses = profile.school_id ? await getSchoolClasses(profile.school_id) : [];
  const schoolSubjects = profile.school_id ? await getSchoolSubjects(profile.school_id) : [];

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">User management</p>
            <h1 className="section-title mt-2">Create teachers and students</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: Institution Admin</p>
          </div>
          <SignOutButton />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr,1.1fr]">
          <div className="card p-4">
            <h2 className="text-lg font-semibold">Add a user</h2>
            <div className="mt-4">
              <UserCreateForm
                mode="school-user"
                schoolLocked={Boolean(profile.school_id)}
                schoolId={profile.school_id ?? ""}
                classes={schoolClasses}
                subjects={schoolSubjects}
              />
            </div>
          </div>
          <div className="grid gap-4">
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
            <TenantUsersManager
              title="Students"
              users={tenantUsers.students.map((student) => ({
                id: student.id,
                fullName: student.full_name,
                email: student.email,
                role: "student" as const,
                isActive: student.is_active ?? true,
                subtitle: `${student.tokensUsed.toLocaleString()} tokens used`,
              }))}
            />
          </div>
        </div>
      </section>
      <AdminNav />
    </main>
  );
}
