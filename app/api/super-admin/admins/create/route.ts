import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  schoolName: z.string().min(2),
  city: z.string().min(2),
  password: z.string().min(8).optional(),
});

function generateTemporaryPassword() {
  return `EquipAI!${Math.random().toString(36).slice(-8)}A1`;
}

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const actorProfile = await getProfileRole(supabase, user.id);
    if (!actorProfile || actorProfile.role !== "super_admin") {
      return NextResponse.json({ error: "Only super admins can create admins." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    const { data: school, error: schoolError } = await admin
      .from("schools")
      .insert({ name: body.schoolName, city: body.city })
      .select("id")
      .single();

    if (schoolError) throw schoolError;

    const tempPassword = body.password?.trim() || generateTemporaryPassword();
    const { data: createdUser, error: createError } = await admin.auth.admin.createUser({
      email: body.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        role: "admin",
        full_name: body.fullName,
      },
    });

    if (createError || !createdUser.user) {
      throw createError ?? new Error("Could not create auth user.");
    }

    const { error: profileError } = await admin.from("users").insert({
      id: createdUser.user.id,
      email: body.email,
      full_name: body.fullName,
      role: "admin",
      school_id: school.id,
      invited_by: user.id,
    });

    if (profileError) throw profileError;

    await logAdminAudit({
      actorUserId: user.id,
      targetUserId: createdUser.user.id,
      schoolId: school.id,
      action: "create_admin",
      details: { email: body.email, schoolName: body.schoolName },
    });

    return NextResponse.json({
      success: true,
      message: "Institution and admin created successfully.",
      schoolId: school.id,
      temporaryPassword: body.password ? null : tempPassword,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create admin." },
      { status: 400 },
    );
  }
}
