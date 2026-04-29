import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  userId: z.string().uuid(),
  isActive: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only institution admins can change user status." }, { status: 403 });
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

    if (!["teacher", "student"].includes(target.role)) {
      return NextResponse.json({ error: "Only teacher and student accounts can be disabled here." }, { status: 400 });
    }

    if (actorProfile.role === "admin" && actorProfile.school_id !== target.school_id) {
      return NextResponse.json({ error: "You can only manage users inside your own institution." }, { status: 403 });
    }

    const { error } = await admin
      .from("users")
      .update({
        is_active: body.isActive,
        disabled_at: body.isActive ? null : new Date().toISOString(),
      })
      .eq("id", body.userId);
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      targetUserId: body.userId,
      schoolId: target.school_id ?? null,
      action: body.isActive ? "enable_school_user" : "disable_school_user",
      details: { role: target.role, isActive: body.isActive },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not update user status." },
      { status: 400 },
    );
  }
}
