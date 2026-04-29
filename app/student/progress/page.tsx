import { BadgePill } from "@/components/student/BadgePill";
import { StudentNav } from "@/components/student/StudentNav";
import { topicCards } from "@/lib/mock-data";
import { levelFromXp } from "@/lib/utils";

export default function StudentProgressPage() {
  const totalXp = topicCards.reduce((sum, topic) => sum + (topic.xp ?? 0), 0);
  const level = levelFromXp(totalXp);

  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div>
          <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">My EquipAI Journey</p>
          <h1 className="section-title mt-2">Progress you can feel</h1>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-4">
            <div className="ring-animate grid h-24 w-24 place-items-center rounded-full border-8 border-[var(--primary-soft)] bg-white text-center">
              <div>
                <p className="text-xs text-stone-500">Level</p>
                <p className="text-2xl font-semibold">{level}</p>
              </div>
            </div>
            <div>
              <p className="text-3xl font-semibold">{totalXp} XP</p>
              <p className="text-stone-500">Keep your streak going this week.</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-semibold">Per-topic scores</h2>
          <div className="mt-4 space-y-4">
            {topicCards.map((topic) => (
              <div key={topic.id}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>{topic.title}</span>
                  <span>{topic.score}%</span>
                </div>
                <div className="h-3 rounded-full bg-stone-100">
                  <div className="h-3 rounded-full bg-[var(--primary-dark)]" style={{ width: `${topic.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-semibold">Weekly activity</h2>
          <div className="mt-4 grid grid-cols-7 gap-2 text-center">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
              <div key={`${day}-${index}`} className="rounded-2xl bg-stone-50 p-3">
                <p className="text-xs text-stone-500">{day}</p>
                <div className={`mx-auto mt-2 h-3 w-3 rounded-full ${index < 5 ? "bg-[var(--primary-dark)]" : "bg-stone-200"}`} />
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-semibold">Badges</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {["First Chat", "Quiz Master", "7-Day Streak", "Fully Equipped"].map((badge) => (
              <BadgePill key={badge} label={badge} />
            ))}
          </div>
        </div>
      </section>
      <StudentNav />
    </main>
  );
}
