import { redirect } from "next/navigation";
import { SuperAdminNav } from "@/components/admin/SuperAdminNav";
import { UserCreateForm } from "@/components/admin/UserCreateForm";
import { TenantListManager } from "@/components/admin/TenantListManager";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getLiveTenants } from "@/lib/tenant-data";

export default async function SuperAdminTenantsPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "super_admin") redirect("/login");

  const tenants = await getLiveTenants();

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">School management</p>
            <h1 className="section-title mt-2">Create institutions and assign admins</h1>
            <p className="mt-2 text-sm text-stone-500">Logged in role: Super Admin</p>
          </div>
          <SignOutButton />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr,1.1fr]">
          <div className="card p-4">
            <h2 className="text-lg font-semibold">Create an institution</h2>
            <div className="mt-4">
              <UserCreateForm mode="admin" />
            </div>
          </div>
          <div className="card p-4">
            <h2 className="text-lg font-semibold">Schools and institutions</h2>
            <div className="mt-3">
              <TenantListManager tenants={tenants} />
            </div>
          </div>
        </div>
      </section>
      <SuperAdminNav />
    </main>
  );
}
