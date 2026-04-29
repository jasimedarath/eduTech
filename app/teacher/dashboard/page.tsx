import { HeatmapStrip } from "@/components/charts/HeatmapStrip";
import { TeacherNav } from "@/components/teacher/TeacherNav";
import { StatCard } from "@/components/teacher/StatCard";
import { PullToRefresh } from "@/components/ui/PullToRefresh";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { heatmap, libraryItems, students } from "@/lib/mock-data";

export default function TeacherDashboardPage() {
  return (
    <main className="page-shell">
      <PullToRefresh>
        <section className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Teacher dashboard</p>
              <h1 className="section-title mt-2">Your class at a glance</h1>
            </div>
            <SignOutButton />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Total students" value="32" hint="Across 2 active classes" />
            <StatCard label="Avg understanding" value="71%" hint="Up 6% this week" />
            <StatCard label="AI content this week" value="18" hint="9 explanations, 4 quizzes, 5 visuals" />
          </div>
          <div className="card p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Concept heatmap</h2>
              <p className="text-sm text-stone-500">Scroll sideways on mobile</p>
            </div>
            <HeatmapStrip items={heatmap} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-4">
              <h2 className="text-lg font-semibold">Struggling students</h2>
              <div className="mt-3 space-y-3">
                {students.filter((student) => student.score < 50).map((student) => (
                  <div key={student.id} className="flex items-center justify-between rounded-2xl bg-stone-50 p-3">
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-sm text-stone-500">{student.strugglingTopic}</p>
                    </div>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-500">{student.score}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-4">
              <h2 className="text-lg font-semibold">Recent AI content</h2>
              <div className="mt-3 space-y-3">
                {libraryItems.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-stone-50 p-3">
                    <p className="font-medium">{item.topic}</p>
                    <p className="text-sm text-stone-500">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </PullToRefresh>
      <TeacherNav />
    </main>
  );
}
