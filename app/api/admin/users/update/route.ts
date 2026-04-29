import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only institution admins can update users." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { data: target } = await admin
      .from("users")
      .select("school_id, role")
      .eq("id", body.userId)
      .maybeSingle<{ school_id: string | null; role: string }>();

    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (actorProfile.role === "admin" && actorProfile.school_id !== target.school_id) {
      return NextResponse.json({ error: "You can only update users inside your own institution." }, { status: 403 });
    }

    const { error } = await admin.from("users").update({ full_name: body.fullName }).eq("id", body.userId);
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      targetUserId: body.userId,
      schoolId: target.school_id ?? null,
      action: "update_school_user",
      details: { fullName: body.fullName, role: target.role },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update user." }, { status: 400 });
  }
}
