import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { SchoolClassesManager } from "@/components/admin/SchoolClassesManager";
import { SchoolSubjectsManager } from "@/components/admin/SchoolSubjectsManager";
import { TenantProfileForm } from "@/components/admin/TenantProfileForm";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getSchoolClasses, getSchoolSubjects } from "@/lib/tenant-data";

export default async function AdminTenantPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) redirect("/login");

  const { data: school } = profile.school_id
    ? await supabase.from("schools").select("id, name, city").eq("id", profile.school_id).maybeSingle<{ id: string; name: string; city: string }>()
    : { data: null };
  const schoolClasses = profile.school_id ? await getSchoolClasses(profile.school_id) : [];
  const schoolSubjects = profile.school_id ? await getSchoolSubjects(profile.school_id) : [];

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">School profile</p>
            <h1 className="section-title mt-2">Manage institution details</h1>
          </div>
          <SignOutButton />
        </div>
        <div className="card p-4">
          <p className="mb-1 text-sm text-stone-500">Logged in role</p>
          <p className="text-lg font-semibold capitalize">{profile.role.replace("_", " ")}</p>
        </div>
        {school ? (
          <div className="grid gap-4">
            <div className="card p-4">
              <TenantProfileForm
                schoolId={school.id}
                adminName={user.user_metadata?.full_name ?? user.email ?? "Admin"}
                adminEmail={user.email ?? ""}
                schoolName={school.name}
                city={school.city}
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <SchoolClassesManager schoolId={school.id} classes={schoolClasses} />
              <SchoolSubjectsManager schoolId={school.id} subjects={schoolSubjects} />
            </div>
          </div>
        ) : (
          <div className="card p-4 text-sm text-stone-600">
            No school is linked to this admin account yet.
          </div>
        )}
      </section>
      <AdminNav />
    </main>
  );
}
