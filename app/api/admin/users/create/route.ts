import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { logAdminAudit } from "@/lib/usage";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["teacher", "student"]),
  schoolId: z.string().uuid(),
  classId: z.string().uuid().optional(),
  classIds: z.array(z.string().uuid()).optional().default([]),
  subjectIds: z.array(z.string().uuid()).optional().default([]),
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
    if (!actorProfile || (actorProfile.role !== "admin" && actorProfile.role !== "super_admin")) {
      return NextResponse.json({ error: "Only admins can create teacher and student users." }, { status: 403 });
    }

    if (actorProfile.role === "admin" && actorProfile.school_id !== body.schoolId) {
      return NextResponse.json({ error: "Admins can only create users for their own school." }, { status: 403 });
    }

    if (body.role === "student" && !body.classId) {
      return NextResponse.json({ error: "Please select a class for the student." }, { status: 400 });
    }

    if (body.role === "teacher" && body.classIds.length === 0) {
      return NextResponse.json({ error: "Please assign at least one class to the teacher." }, { status: 400 });
    }

    if (body.role === "teacher" && body.subjectIds.length === 0) {
      return NextResponse.json({ error: "Please assign at least one subject to the teacher." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    if (body.role === "student" && body.classId) {
      const { data: classRecord } = await admin
        .from("classes")
        .select("id, school_id")
        .eq("id", body.classId)
        .maybeSingle<{ id: string; school_id: string }>();

      if (!classRecord || classRecord.school_id !== body.schoolId) {
        return NextResponse.json({ error: "Selected class does not belong to this school." }, { status: 400 });
      }
    }

    if (body.role === "teacher" && body.subjectIds.length) {
      const { data: subjects } = await admin
        .from("school_subjects")
        .select("id")
        .eq("school_id", body.schoolId)
        .in("id", body.subjectIds);
      if ((subjects ?? []).length !== body.subjectIds.length) {
        return NextResponse.json({ error: "One or more selected subjects do not belong to this school." }, { status: 400 });
      }
    }

    if (body.role === "teacher" && body.classIds.length) {
      const { data: classRows } = await admin
        .from("classes")
        .select("id")
        .eq("school_id", body.schoolId)
        .in("id", body.classIds);
      if ((classRows ?? []).length !== body.classIds.length) {
        return NextResponse.json({ error: "One or more selected classes do not belong to this school." }, { status: 400 });
      }
    }

    const tempPassword = body.password?.trim() || generateTemporaryPassword();
    const { data: createdUser, error: createError } = await admin.auth.admin.createUser({
      email: body.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        role: body.role,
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
      role: body.role,
      school_id: body.schoolId,
      is_active: true,
      invited_by: user.id,
    });

    if (profileError) throw profileError;

    if (body.role === "teacher") {
      const { error: assignmentError } = await admin.from("teacher_class_assignments").insert(
        body.classIds.map((classId) => ({
          teacher_id: createdUser.user.id,
          class_id: classId,
          school_id: body.schoolId,
        })),
      );
      if (assignmentError) throw assignmentError;

      const { error: subjectAssignmentError } = await admin.from("teacher_subject_assignments").insert(
        body.subjectIds.map((subjectId) => ({
          teacher_id: createdUser.user.id,
          subject_id: subjectId,
          school_id: body.schoolId,
        })),
      );
      if (subjectAssignmentError) throw subjectAssignmentError;
    }

    if (body.role === "student" && body.classId) {
      const { error: enrollmentError } = await admin.from("class_enrollments").insert({
        class_id: body.classId,
        student_id: createdUser.user.id,
      });

      if (enrollmentError) throw enrollmentError;
    }

    await logAdminAudit({
      actorUserId: user.id,
      targetUserId: createdUser.user.id,
      schoolId: body.schoolId,
      action: `create_${body.role}`,
      details: {
        email: body.email,
        classId: body.classId ?? null,
        classIds: body.classIds,
        subjectIds: body.subjectIds,
      },
    });

    return NextResponse.json({
      success: true,
      message: `${body.role === "teacher" ? "Teacher" : "Student"} created successfully.`,
      temporaryPassword: body.password ? null : tempPassword,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create user." },
      { status: 400 },
    );
  }
}
