import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  subjectId: z.string().uuid(),
  schoolId: z.string().uuid(),
  name: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only institution admins can manage subjects." }, { status: 403 });
    }
    if (actorProfile.role === "admin" && actorProfile.school_id !== body.schoolId) {
      return NextResponse.json({ error: "You can only manage subjects for your own institution." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("school_subjects")
      .update({ name: body.name })
      .eq("id", body.subjectId)
      .eq("school_id", body.schoolId);
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      schoolId: body.schoolId,
      action: "update_school_subject",
      details: { subjectId: body.subjectId, name: body.name },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not update subject." },
      { status: 400 },
    );
  }
}
