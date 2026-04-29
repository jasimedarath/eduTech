import { PracticeDeck } from "@/components/student/PracticeDeck";
import { StudentNav } from "@/components/student/StudentNav";
import { generateQuiz } from "@/lib/claude";

export default async function StudentPracticePage() {
  const questions = await generateQuiz("Fractions", 7);

  return (
    <main className="page-shell">
      <div className="mb-4">
        <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">Practice</p>
        <h1 className="section-title mt-2">One question at a time</h1>
      </div>
      <PracticeDeck questions={questions.slice(0, 5)} />
      <StudentNav />
    </main>
  );
}
