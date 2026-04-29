import { redirect } from "next/navigation";
import { SupabaseClient } from "@supabase/supabase-js";
import { Role } from "@/lib/types";

export async function getProfileRole(
  supabase: SupabaseClient,
  userId: string,
) {
  const { data } = await supabase
    .from("users")
    .select("role, school_id, is_active")
    .eq("id", userId)
    .maybeSingle<{ role: Role; school_id: string | null; is_active: boolean }>();

  return data ?? null;
}

export async function resolveAppRoute(
  supabase: SupabaseClient,
  userId: string,
  metadataRole?: string | null,
) {
  const profile = await getProfileRole(supabase, userId);

  if (profile && profile.is_active === false) {
    return "/login?disabled=1";
  }

  if (profile?.role === "super_admin") {
    return "/super-admin/dashboard";
  }

  if (profile?.role === "admin") {
    return "/admin/dashboard";
  }

  if (profile?.role === "teacher") {
    return "/teacher/dashboard";
  }

  if (profile?.role === "student") {
    return "/student/topics";
  }

  const role = metadataRole === "teacher" || metadataRole === "student" ? metadataRole : "teacher";
  return `/onboarding?role=${role}`;
}

export function routeForRole(role: Role) {
  switch (role) {
    case "super_admin":
      return "/super-admin/dashboard";
    case "admin":
      return "/admin/dashboard";
    case "teacher":
      return "/teacher/dashboard";
    case "student":
      return "/student/topics";
  }
}

export function assertRoleAccess(userRole: Role | null, allowedRoles: Role[]) {
  if (!userRole || !allowedRoles.includes(userRole)) {
    redirect(routeForRole(userRole ?? "teacher"));
  }
}
