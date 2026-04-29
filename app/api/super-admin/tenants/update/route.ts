import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  schoolId: z.string().uuid(),
  schoolName: z.string().min(2),
  city: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const profile = await getProfileRole(supabase, user.id);
    if (profile?.role !== "super_admin") {
      return NextResponse.json({ error: "Only super admins can update tenants." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("schools").update({ name: body.schoolName, city: body.city }).eq("id", body.schoolId);
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      schoolId: body.schoolId,
      action: "super_admin_update_tenant",
      details: { schoolName: body.schoolName, city: body.city },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update tenant." }, { status: 400 });
  }
}
