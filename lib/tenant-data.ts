import { AdminSnapshot, TeacherSnapshot, TenantSnapshot, UsageSnapshot } from "@/lib/types";
import { createSupabaseAdminClient } from "@/lib/supabase-server";

type UserRow = {
  id: string;
  full_name: string;
  email: string;
  role: "super_admin" | "admin" | "teacher" | "student";
  school_id: string | null;
  is_active?: boolean;
};

type SchoolRow = {
  id: string;
  name: string;
  city: string;
  is_active?: boolean;
};

type UsageLogRow = {
  user_id: string | null;
  school_id: string | null;
  tokens_input: number | null;
  tokens_output: number | null;
  estimated_cost: number | null;
  created_at?: string;
};

type ClassRow = {
  id: string;
  teacher_id: string;
  name?: string;
};

type EnrollmentRow = {
  class_id: string;
};

export async function getLiveTenants(): Promise<TenantSnapshot[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const supabase = createSupabaseAdminClient();

  const [{ data: schools, error: schoolsError }, { data: users, error: usersError }] = await Promise.all([
    supabase.from("schools").select("id, name, city, is_active").order("created_at", { ascending: false }),
    supabase.from("users").select("id, role, school_id"),
  ]);

  if (schoolsError || usersError || !schools) return [];

  const groupedUsers = new Map<string, { adminCount: number; teacherCount: number; studentCount: number }>();
  (users ?? []).forEach((user) => {
    if (!user.school_id) return;
    const current = groupedUsers.get(user.school_id) ?? { adminCount: 0, teacherCount: 0, studentCount: 0 };
    if (user.role === "admin") current.adminCount += 1;
    if (user.role === "teacher") current.teacherCount += 1;
    if (user.role === "student") current.studentCount += 1;
    groupedUsers.set(user.school_id, current);
  });

  return (schools as SchoolRow[]).map((school) => {
    const counts = groupedUsers.get(school.id) ?? { adminCount: 0, teacherCount: 0, studentCount: 0 };
    return {
      id: school.id,
      name: school.name,
      city: school.city,
      isActive: school.is_active ?? true,
      adminCount: counts.adminCount,
      teacherCount: counts.teacherCount,
      studentCount: counts.studentCount,
    };
  });
}

export async function getLiveAdmins(): Promise<AdminSnapshot[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const supabase = createSupabaseAdminClient();

  const [{ data: adminUsers, error: adminsError }, { data: allUsers, error: allUsersError }, { data: schools, error: schoolsError }] = await Promise.all([
    supabase.from("users").select("id, full_name, school_id, role").eq("role", "admin"),
    supabase.from("users").select("id, role, school_id"),
    supabase.from("schools").select("id, name"),
  ]);

  if (adminsError || allUsersError || schoolsError || !adminUsers) return [];
  const schoolMap = new Map((schools ?? []).map((school) => [school.id, school.name]));

  return (adminUsers as Array<{ id: string; full_name: string; school_id: string | null }>).map((admin) => {
    const scoped = (allUsers ?? []).filter((user) => user.school_id === admin.school_id);
    return {
      id: admin.id,
      name: admin.full_name,
      scope: schoolMap.get(admin.school_id ?? "") ?? "Unassigned institution",
      teachersManaged: scoped.filter((user) => user.role === "teacher").length,
      studentsManaged: scoped.filter((user) => user.role === "student").length,
    };
  });
}

export async function getLiveTenantUsers(schoolId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      teachers: [],
      students: [],
    };
  }

  const supabase = createSupabaseAdminClient();
  const [{ data: users, error: usersError }, { data: usageLogs, error: usageError }] = await Promise.all([
    supabase.from("users").select("id, full_name, email, role, school_id, is_active").eq("school_id", schoolId),
    supabase.from("ai_usage_logs").select("user_id, tokens_input, tokens_output").eq("school_id", schoolId),
  ]);
  if (usersError || usageError) {
    return { teachers: [], students: [] };
  }

  const usageByUser = new Map<string, number>();
  (usageLogs ?? []).forEach((row) => {
    if (!row.user_id) return;
    usageByUser.set(row.user_id, (usageByUser.get(row.user_id) ?? 0) + (row.tokens_input ?? 0) + (row.tokens_output ?? 0));
  });

  const teachers: Array<UserRow & { tokensUsed: number }> = [];
  const students: Array<UserRow & { tokensUsed: number }> = [];

  (users as UserRow[] | null)?.forEach((user) => {
    if (user.role === "teacher") {
      teachers.push({
        ...user,
        tokensUsed: usageByUser.get(user.id) ?? 0,
      });
    }

    if (user.role === "student") {
      students.push({
        ...user,
        tokensUsed: usageByUser.get(user.id) ?? 0,
      });
    }
  });

  return { teachers, students };
}

export async function getTenantSchool(schoolId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data } = await supabase.from("schools").select("id, name, city, is_active").eq("id", schoolId).maybeSingle<SchoolRow>();
  return data;
}

export async function getSchoolClasses(schoolId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("classes")
    .select("id, name, grade")
    .eq("school_id", schoolId)
    .order("created_at", { ascending: true });

  if (error) return [];

  return ((data as Array<{ id: string; name: string; grade: number }> | null) ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    grade: item.grade,
  }));
}

export async function getSchoolSubjects(schoolId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("school_subjects")
    .select("id, name")
    .eq("school_id", schoolId)
    .order("name", { ascending: true });

  if (error) return [];

  return ((data as Array<{ id: string; name: string }> | null) ?? []).map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

export async function getUserProfileById(userId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("users")
    .select("id, full_name, email, role, school_id")
    .eq("id", userId)
    .maybeSingle<UserRow>();
  return data;
}

export async function getLiveTeachersAcrossTenants() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return [];
  }

  const supabase = createSupabaseAdminClient();
  const [{ data: teachers, error: teachersError }, { data: schools, error: schoolsError }, { data: classes, error: classesError }, { data: enrollments, error: enrollmentsError }, { data: usageLogs, error: usageError }] = await Promise.all([
    supabase.from("users").select("id, full_name, email, school_id, role").eq("role", "teacher"),
    supabase.from("schools").select("id, name"),
    supabase.from("classes").select("id, teacher_id, school_id"),
    supabase.from("class_enrollments").select("class_id"),
    supabase.from("ai_usage_logs").select("user_id, tokens_input, tokens_output"),
  ]);
  if (teachersError || schoolsError || classesError || enrollmentsError || usageError) return [];

  const schoolNameById = new Map((schools ?? []).map((school) => [school.id, school.name]));
  const classesByTeacher = new Map<string, number>();
  const classTeacherMap = new Map<string, string>();
  (classes as Array<{ id: string; teacher_id: string; school_id: string }> | null)?.forEach((row) => {
    classTeacherMap.set(row.id, row.teacher_id);
    classesByTeacher.set(row.teacher_id, (classesByTeacher.get(row.teacher_id) ?? 0) + 1);
  });

  const studentsByTeacher = new Map<string, number>();
  (enrollments as EnrollmentRow[] | null)?.forEach((row) => {
    const teacherId = classTeacherMap.get(row.class_id);
    if (!teacherId) return;
    studentsByTeacher.set(teacherId, (studentsByTeacher.get(teacherId) ?? 0) + 1);
  });

  const tokensByTeacher = new Map<string, number>();
  (usageLogs as UsageLogRow[] | null)?.forEach((row) => {
    if (!row.user_id) return;
    tokensByTeacher.set(row.user_id, (tokensByTeacher.get(row.user_id) ?? 0) + (row.tokens_input ?? 0) + (row.tokens_output ?? 0));
  });

  return ((teachers as Array<UserRow & { email: string }> | null) ?? [])
    .map((teacher) => ({
      id: teacher.id,
      name: teacher.full_name,
      email: teacher.email,
      schoolName: schoolNameById.get(teacher.school_id ?? "") ?? "Unassigned tenant",
      classes: classesByTeacher.get(teacher.id) ?? 0,
      students: studentsByTeacher.get(teacher.id) ?? 0,
      tokensUsed: tokensByTeacher.get(teacher.id) ?? 0,
    }))
    .sort((left, right) => right.tokensUsed - left.tokensUsed || left.schoolName.localeCompare(right.schoolName));
}

export async function getSuperAdminDashboardData(): Promise<{
  stats: UsageSnapshot[];
  admins: AdminSnapshot[];
}> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      stats: [
        { label: "Active institutions", value: "0", hint: "Connect Supabase to load real schools" },
        { label: "Admins on platform", value: "0", hint: "No live admin data available" },
        { label: "Platform AI requests", value: "0", hint: "Past 30 days" },
      ],
      admins: [],
    };
  }

  const supabase = createSupabaseAdminClient();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [{ data: schools, error: schoolsError }, { data: users, error: usersError }, { data: usageLogs, error: usageError }] = await Promise.all([
    supabase.from("schools").select("id, is_active"),
    supabase.from("users").select("id, role, school_id"),
    supabase.from("ai_usage_logs").select("id, created_at").gte("created_at", since.toISOString()),
  ]);
  if (schoolsError || usersError || usageError) {
    return {
      stats: [
        { label: "Active institutions", value: "0", hint: "Live data could not be loaded" },
        { label: "Admins on platform", value: "0", hint: "Live data could not be loaded" },
        { label: "Platform AI requests", value: "0", hint: "Past 30 days" },
      ],
      admins: [],
    };
  }

  const adminCount = (users ?? []).filter((user) => user.role === "admin").length;
  const superAdminCount = (users ?? []).filter((user) => user.role === "super_admin").length;

  return {
    stats: [
      {
        label: "Active institutions",
        value: Intl.NumberFormat("en-IN").format((((schools ?? []) as Array<{ id: string; is_active?: boolean }>)).filter((school) => school.is_active ?? true).length),
        hint: "Active schools and institutions",
      },
      {
        label: "Admins on platform",
        value: Intl.NumberFormat("en-IN").format(adminCount + superAdminCount),
        hint: `${superAdminCount} super admin${superAdminCount === 1 ? "" : "s"} + ${adminCount} institution admin${adminCount === 1 ? "" : "s"}`,
      },
      {
        label: "Platform AI requests",
        value: Intl.NumberFormat("en-IN").format((usageLogs ?? []).length),
        hint: "Past 30 days",
      },
    ],
    admins: await getLiveAdmins(),
  };
}

export async function getAdminDashboardData(schoolId: string): Promise<{
  stats: UsageSnapshot[];
  teachers: TeacherSnapshot[];
}> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      stats: [
        { label: "Monthly AI requests", value: "0", hint: "Live data unavailable" },
        { label: "Estimated token usage", value: "0", hint: "Live data unavailable" },
        { label: "Estimated AI cost", value: "$0", hint: "Live data unavailable" },
      ],
      teachers: [],
    };
  }

  const supabase = createSupabaseAdminClient();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [{ data: users, error: usersError }, { data: classes, error: classesError }, { data: enrollments, error: enrollmentsError }, { data: usageLogs, error: usageError }] = await Promise.all([
    supabase.from("users").select("id, full_name, role").eq("school_id", schoolId),
    supabase.from("classes").select("id, teacher_id").eq("school_id", schoolId),
    supabase.from("class_enrollments").select("class_id, classes!inner(school_id)").eq("classes.school_id", schoolId),
    supabase.from("ai_usage_logs").select("user_id, school_id, tokens_input, tokens_output, estimated_cost, created_at").eq("school_id", schoolId).gte("created_at", since.toISOString()),
  ]);
  if (usersError || classesError || enrollmentsError || usageError) {
    return {
      stats: [
        { label: "Monthly AI requests", value: "0", hint: "Live data unavailable" },
        { label: "Estimated token usage", value: "0", hint: "Live data unavailable" },
        { label: "Estimated AI cost", value: "$0", hint: "Live data unavailable" },
      ],
      teachers: [],
    };
  }

  const teachers = (users ?? []).filter((user) => user.role === "teacher");
  const monthlyRequests = (usageLogs ?? []).length;
  const totalTokens = (usageLogs ?? []).reduce((sum, row) => sum + (row.tokens_input ?? 0) + (row.tokens_output ?? 0), 0);
  const totalCost = (usageLogs ?? []).reduce((sum, row) => sum + Number(row.estimated_cost ?? 0), 0);

  const classesByTeacher = new Map<string, number>();
  (classes as ClassRow[] | null)?.forEach((classRow) => {
    classesByTeacher.set(classRow.teacher_id, (classesByTeacher.get(classRow.teacher_id) ?? 0) + 1);
  });

  const studentCountsByTeacher = new Map<string, number>();
  const classTeacherMap = new Map<string, string>();
  (classes as ClassRow[] | null)?.forEach((classRow) => {
    classTeacherMap.set(classRow.id, classRow.teacher_id);
  });

  (enrollments as EnrollmentRow[] | null)?.forEach((enrollment) => {
    const teacherId = classTeacherMap.get(enrollment.class_id);
    if (!teacherId) return;
    studentCountsByTeacher.set(teacherId, (studentCountsByTeacher.get(teacherId) ?? 0) + 1);
  });

  const tokensByTeacher = new Map<string, number>();
  (usageLogs as UsageLogRow[] | null)?.forEach((row) => {
    if (!row.user_id) return;
    tokensByTeacher.set(row.user_id, (tokensByTeacher.get(row.user_id) ?? 0) + (row.tokens_input ?? 0) + (row.tokens_output ?? 0));
  });

  return {
    stats: [
      {
        label: "Monthly AI requests",
        value: Intl.NumberFormat("en-IN").format(monthlyRequests),
        hint: "Across teachers and students",
      },
      {
        label: "Estimated token usage",
        value: formatTokenCount(totalTokens),
        hint: "Anthropic input + output tokens",
      },
      {
        label: "Estimated AI cost",
        value: formatCurrency(totalCost),
        hint: "This month across all providers",
      },
    ],
    teachers: teachers.map((teacher) => ({
      id: teacher.id,
      name: teacher.full_name,
      subject: `${classesByTeacher.get(teacher.id) ?? 0} active classes`,
      classes: classesByTeacher.get(teacher.id) ?? 0,
      students: studentCountsByTeacher.get(teacher.id) ?? 0,
      tokensUsed: tokensByTeacher.get(teacher.id) ?? 0,
    })).sort((left, right) => right.tokensUsed - left.tokensUsed || right.students - left.students),
  };
}

function formatTokenCount(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return Intl.NumberFormat("en-IN").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
