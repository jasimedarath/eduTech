import { redirect } from "next/navigation";
import { SuperAdminNav } from "@/components/admin/SuperAdminNav";
import { AdminListManager } from "@/components/admin/AdminListManager";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getLiveAdmins } from "@/lib/tenant-data";

export default async function SuperAdminAdminsPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "super_admin") redirect("/login");

  const admins = await getLiveAdmins();

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Admin management</p>
            <h1 className="section-title mt-2">Review tenant admins</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: Super Admin</p>
          </div>
          <SignOutButton />
        </div>
        <div className="card p-4">
          <h2 className="text-lg font-semibold">Current admins</h2>
          <div className="mt-3">
            <AdminListManager admins={admins} />
          </div>
        </div>
      </section>
      <SuperAdminNav />
    </main>
  );
}
