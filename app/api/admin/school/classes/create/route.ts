import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  schoolId: z.string().uuid(),
  name: z.string().min(2),
  grade: z.coerce.number().int().min(6).max(8),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only institution admins can manage classes." }, { status: 403 });
    }
    if (actorProfile.role === "admin" && actorProfile.school_id !== body.schoolId) {
      return NextResponse.json({ error: "You can only manage classes for your own institution." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("classes")
      .insert({
        name: body.name,
        grade: body.grade,
        subject: "General",
        school_id: body.schoolId,
        teacher_id: null,
      })
      .select("id, name, grade")
      .single();
    if (error) throw error;

    await logAdminAudit({
      actorUserId: user.id,
      schoolId: body.schoolId,
      action: "create_school_class",
      details: { name: body.name, grade: body.grade },
    });

    return NextResponse.json({ success: true, class: data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create class." },
      { status: 400 },
    );
  }
}
