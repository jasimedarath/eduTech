import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function OfflinePage() {
  return (
    <main className="page-shell flex min-h-screen items-center">
      <section className="card mx-auto max-w-md p-6 text-center">
        <div className="mb-4 flex justify-center">
          <Logo compact />
        </div>
        <h1 className="text-2xl font-semibold">You&apos;re offline</h1>
        <p className="mt-3 text-stone-600">
          Chat and AI generation need internet. Your progress and topics are still available.
        </p>
        <div className="mt-6 grid gap-3">
          <Link href="/student/topics" className="brand-button rounded-2xl px-4 py-3 font-semibold">
            View My Topics
          </Link>
          <Link href="/student/progress" className="rounded-2xl border border-stone-200 px-4 py-3 font-semibold">
            View My Progress
          </Link>
        </div>
      </section>
    </main>
  );
}
