import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  adminUserId: z.string().uuid(),
  fullName: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const profile = await getProfileRole(supabase, user.id);
    if (profile?.role !== "super_admin") {
      return NextResponse.json({ error: "Only super admins can update admins." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { data: target } = await admin.from("users").select("school_id").eq("id", body.adminUserId).maybeSingle<{ school_id: string | null }>();
    const { error } = await admin.from("users").update({ full_name: body.fullName }).eq("id", body.adminUserId);
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      targetUserId: body.adminUserId,
      schoolId: target?.school_id ?? null,
      action: "update_admin",
      details: { fullName: body.fullName },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update admin." }, { status: 400 });
  }
}
