import { StudentNav } from "@/components/student/StudentNav";
import { PullToRefresh } from "@/components/ui/PullToRefresh";
import { SignOutButton } from "@/components/ui/SignOutButton";
import { topicCards } from "@/lib/mock-data";

export default function StudentTopicsPage() {
  return (
    <main className="page-shell">
      <PullToRefresh>
        <section className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Topics</p>
              <h1 className="section-title mt-2">Your class topics</h1>
            </div>
            <SignOutButton />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {topicCards.map((topic) => (
              <article key={topic.id} className="card p-4">
                <p className="text-sm text-stone-500">{topic.subject} · Grade {topic.grade}</p>
                <h2 className="mt-2 text-xl font-semibold">{topic.title}</h2>
                <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-2xl bg-stone-50 p-3">
                    <p className="text-stone-500">Score</p>
                    <p className="font-semibold">{topic.score}%</p>
                  </div>
                  <div className="rounded-2xl bg-stone-50 p-3">
                    <p className="text-stone-500">XP</p>
                    <p className="font-semibold">{topic.xp}</p>
                  </div>
                  <div className="rounded-2xl bg-stone-50 p-3">
                    <p className="text-stone-500">Last</p>
                    <p className="font-semibold">{topic.lastStudied}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </PullToRefresh>
      <StudentNav />
    </main>
  );
}
