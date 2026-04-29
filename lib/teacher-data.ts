import { StudentSnapshot } from "@/lib/types";
import { students as mockStudents } from "@/lib/mock-data";
import { createSupabaseAdminClient } from "@/lib/supabase-server";

type EnrollmentRow = {
  student_id: string;
};

type StudentUserRow = {
  id: string;
  full_name: string;
};

type ProgressRow = {
  student_id: string;
  topic_id: string;
  understanding_score: number;
  xp_earned: number;
};

type TopicRow = {
  id: string;
  title: string;
};

type AttemptRow = {
  student_id: string;
  is_correct: boolean;
  attempted_at: string;
};

type ChatRow = {
  student_id: string;
};

export async function getTeacherClasses(teacherId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return [
      { id: "demo-class", name: "Demo Class" },
    ];
  }

  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("teacher_class_assignments")
    .select("class_id, classes!inner(id, name, grade)")
    .eq("teacher_id", teacherId)
    .order("assigned_at", { ascending: true });

  return (((data as Array<{ class_id: string; classes: { id: string; name: string; grade: number } }> | null) ?? [])).map((item) => ({
    id: item.class_id,
    name: `${item.classes.name ?? "Untitled Class"} (${item.classes.grade})`,
  }));
}

export async function getTeacherStudents(teacherId: string, classId?: string | null): Promise<StudentSnapshot[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return mockStudents;

  const supabase = createSupabaseAdminClient();
  const { data: assignments } = await supabase
    .from("teacher_class_assignments")
    .select("class_id")
    .eq("teacher_id", teacherId);
  const allClassIds = (((assignments as Array<{ class_id: string }> | null) ?? []).map((item) => item.class_id));
  const classIds = classId && allClassIds.includes(classId) ? [classId] : allClassIds;
  if (!classIds.length) return [];

  const { data: enrollments } = await supabase.from("class_enrollments").select("student_id").in("class_id", classIds);
  const studentIds = Array.from(new Set(((enrollments as EnrollmentRow[] | null) ?? []).map((item) => item.student_id)));
  if (!studentIds.length) return [];

  const [{ data: studentUsers }, { data: progressRows }, { data: attemptRows }, { data: chatRows }] = await Promise.all([
    supabase.from("users").select("id, full_name").in("id", studentIds),
    supabase.from("student_progress").select("student_id, topic_id, understanding_score, xp_earned").in("student_id", studentIds),
    supabase.from("quiz_attempts").select("student_id, is_correct, attempted_at").in("student_id", studentIds),
    supabase.from("chat_messages").select("student_id").in("student_id", studentIds),
  ]);

  const topicIds = Array.from(new Set(((progressRows as ProgressRow[] | null) ?? []).map((item) => item.topic_id)));
  const { data: topics } = topicIds.length
    ? await supabase.from("topics").select("id, title").in("id", topicIds)
    : { data: [] };

  const topicTitleById = new Map(((topics as TopicRow[] | null) ?? []).map((topic) => [topic.id, topic.title]));
  const progressByStudent = new Map<string, ProgressRow[]>();
  ((progressRows as ProgressRow[] | null) ?? []).forEach((row) => {
    progressByStudent.set(row.student_id, [...(progressByStudent.get(row.student_id) ?? []), row]);
  });

  const attemptsByStudent = new Map<string, AttemptRow[]>();
  ((attemptRows as AttemptRow[] | null) ?? []).forEach((row) => {
    attemptsByStudent.set(row.student_id, [...(attemptsByStudent.get(row.student_id) ?? []), row]);
  });

  const chatStudentIds = new Set(((chatRows as ChatRow[] | null) ?? []).map((row) => row.student_id));

  return ((studentUsers as StudentUserRow[] | null) ?? [])
    .map((student) => {
      const studentProgress = progressByStudent.get(student.id) ?? [];
      const studentAttempts = attemptsByStudent.get(student.id) ?? [];
      const avgScore = studentProgress.length
        ? Math.round(studentProgress.reduce((sum, item) => sum + item.understanding_score, 0) / studentProgress.length)
        : 0;
      const xp = studentProgress.reduce((sum, item) => sum + item.xp_earned, 0);
      const weakest = [...studentProgress].sort((left, right) => left.understanding_score - right.understanding_score)[0];
      const streak = computeStreak(studentAttempts.map((item) => item.attempted_at));
      const correctAttempts = studentAttempts.filter((item) => item.is_correct).length;

      const badges: string[] = [];
      if (chatStudentIds.has(student.id)) badges.push("First Chat");
      if (correctAttempts >= 5) badges.push("Quiz Master");
      if (streak >= 7) badges.push("7-Day Streak");
      if (xp >= 500 && avgScore >= 80) badges.push("Fully Equipped");
      if (!badges.length) badges.push("Learning");

      return {
        id: student.id,
        name: student.full_name,
        score: avgScore,
        xp,
        streak,
        badges,
        strugglingTopic: weakest ? topicTitleById.get(weakest.topic_id) ?? "Needs support" : undefined,
      };
    })
    .sort((left, right) => right.score - left.score || right.xp - left.xp);
}

function computeStreak(attemptDates: string[]) {
  if (!attemptDates.length) return 0;

  const dayKeys = Array.from(
    new Set(
      attemptDates.map((value) => {
        const date = new Date(value);
        return `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
      }),
    ),
  ).sort((left, right) => (left > right ? -1 : 1));

  let streak = 1;
  for (let index = 1; index < dayKeys.length; index += 1) {
    const current = parseDayKey(dayKeys[index - 1]);
    const next = parseDayKey(dayKeys[index]);
    const diff = (current.getTime() - next.getTime()) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      streak += 1;
      continue;
    }
    break;
  }

  return streak;
}

function parseDayKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month, day));
}
