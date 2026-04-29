import { NextResponse } from "next/server";
import { z } from "zod";
import { getProfileRole } from "@/lib/auth";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  schoolId: z.string().uuid(),
  schoolName: z.string().min(2),
  city: z.string().min(2),
  fullName: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only institution admins can update school data." }, { status: 403 });
    }

    if (actorProfile.role === "admin" && actorProfile.school_id !== body.schoolId) {
      return NextResponse.json({ error: "You can only update your own institution." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { error: schoolError } = await admin
      .from("schools")
      .update({ name: body.schoolName, city: body.city })
      .eq("id", body.schoolId);
    if (schoolError) throw schoolError;

    const { error: profileError } = await admin
      .from("users")
      .update({ full_name: body.fullName })
      .eq("id", user.id);
    if (profileError) throw profileError;

    await logAdminAudit({
      actorUserId: user.id,
      schoolId: body.schoolId,
      action: "update_school_profile",
      details: { schoolName: body.schoolName, city: body.city },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not update school." },
      { status: 400 },
    );
  }
}
