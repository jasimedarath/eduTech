import { TeacherNav } from "@/components/teacher/TeacherNav";
import { PullToRefresh } from "@/components/ui/PullToRefresh";
import { libraryItems } from "@/lib/mock-data";

export default function TeacherLibraryPage() {
  return (
    <main className="page-shell">
      <PullToRefresh>
        <section className="space-y-4">
          <div>
            <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Library</p>
            <h1 className="section-title mt-2">Saved classroom content</h1>
          </div>
          <input type="search" placeholder="Filter by topic or type" className="w-full rounded-2xl border border-stone-200 px-4 py-3" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {libraryItems.map((item) => (
              <button key={item.id} type="button" className="card p-4 text-left">
                <div className="mb-3 inline-flex rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">{item.type}</div>
                <p className="text-lg font-semibold">{item.topic}</p>
                <p className="mt-2 text-sm text-stone-600">{item.summary}</p>
                <p className="mt-4 text-xs text-stone-400">Long press to share · {item.createdAt}</p>
              </button>
            ))}
          </div>
        </section>
      </PullToRefresh>
      <TeacherNav />
    </main>
  );
}
