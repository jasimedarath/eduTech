import { TeacherNav } from "@/components/teacher/TeacherNav";
import { GenerateForm } from "@/components/teacher/GenerateForm";

export default function TeacherGeneratePage() {
  return (
    <main className="page-shell">
      <section className="space-y-4">
        <div>
          <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">AI generation</p>
          <h1 className="section-title mt-2">Create learning content fast</h1>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="card p-4">
            <GenerateForm />
          </div>
          <div className="card p-4">
            <p className="font-semibold">Swipeable output tabs</p>
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {["Explanation", "Image", "Use Case", "Quiz", "Video"].map((tab, index) => (
                <div key={tab} className={`min-w-[220px] rounded-2xl p-4 ${index === 0 ? "bg-[var(--primary-soft)]" : "bg-stone-50"}`}>
                  <p className="font-semibold">{tab}</p>
                  <p className="mt-2 text-sm text-stone-600">Results appear here after generation with save-to-library and share actions.</p>
                </div>
              ))}
            </div>
            <button type="button" className="mt-4 rounded-2xl bg-stone-950 px-4 py-3 font-semibold text-white">
              Save to Library
            </button>
          </div>
        </div>
      </section>
      <TeacherNav />
    </main>
  );
}
