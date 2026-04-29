import Link from "next/link";
import { ArrowRight, Bot, Library, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="card overflow-hidden p-6 md:p-8">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <Logo />
            <h1 className="mt-6 text-4xl font-semibold leading-tight md:text-5xl">
              AI learning for middle school classrooms across India.
            </h1>
            <p className="mt-4 text-base text-stone-600 md:text-lg">
              EquipAI helps teachers generate learning content and gives students a friendly AI tutor, mobile-first practice, and offline progress tracking.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="brand-button rounded-2xl px-5 py-3 font-semibold">
                Start with EquipAI
              </Link>
              <Link href="/student/chat" className="rounded-2xl border border-stone-200 bg-white px-5 py-3 font-semibold">
                Preview student mode
              </Link>
            </div>
          </div>
          <div className="grid gap-3 md:w-[320px]">
            {[
              { icon: <Sparkles size={20} />, title: "Teacher AI Studio", text: "Generate explanations, use cases, quizzes, images, and short videos." },
              { icon: <Bot size={20} />, title: "Student AI Tutor", text: "Friendly chat with Indian examples, quick checks, and image follow-ups." },
              { icon: <Library size={20} />, title: "Offline Ready PWA", text: "Topics, progress, and practice stay usable even with patchy internet." },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl bg-stone-950 p-4 text-white">
                <div className="mb-3 inline-flex rounded-2xl bg-white/10 p-3">{item.icon}</div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-stone-300">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            "Teacher dashboards highlight struggling concepts before exams.",
            "Students practice one question at a time with streaks and XP.",
            "PWA install flow works on Android and iPhone without an app store.",
          ].map((text) => (
            <div key={text} className="rounded-2xl bg-[var(--primary-soft)] p-4 text-sm text-stone-700">
              <div className="mb-3 inline-flex rounded-full bg-white p-2 text-[var(--primary-dark)]">
                <ArrowRight size={16} />
              </div>
              {text}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
