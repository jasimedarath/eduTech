import { redirect } from "next/navigation";
import { StudentDetailsSheet } from "@/components/teacher/StudentDetailsSheet";
import { TeacherNav } from "@/components/teacher/TeacherNav";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getProfileRole } from "@/lib/auth";
import { getTeacherClasses, getTeacherStudents } from "@/lib/teacher-data";

export default async function TeacherStudentsPage({
  searchParams,
}: {
  searchParams?: { classId?: string };
}) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getProfileRole(supabase, user.id);
  if (profile?.role !== "teacher") redirect("/login");

  const classes = await getTeacherClasses(user.id);
  const selectedClassId = searchParams?.classId && classes.some((item) => item.id === searchParams.classId)
    ? searchParams.classId
    : classes[0]?.id;
  const students = await getTeacherStudents(user.id, selectedClassId);

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Students</p>
            <h1 className="section-title mt-2">Class roster and learning progress</h1>
          </div>

          {classes.length ? (
            <form method="get" className="w-full max-w-xs">
              <label className="mb-2 block text-sm font-medium text-stone-700">Class</label>
              <select
                name="classId"
                defaultValue={selectedClassId}
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3"
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
              >
                {classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>
                    {classItem.name}
                  </option>
                ))}
              </select>
            </form>
          ) : null}
        </div>

        {classes.length === 0 ? (
          <div className="card p-4 text-sm text-stone-600">No classes are assigned to this teacher yet.</div>
        ) : students.length === 0 ? (
          <div className="card p-4 text-sm text-stone-600">No students are enrolled in the selected class yet.</div>
        ) : (
          <StudentDetailsSheet students={students} />
        )}
      </section>
      <TeacherNav />
    </main>
  );
}
