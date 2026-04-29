import { ChatTutor } from "@/components/chat/ChatTutor";
import { StudentNav } from "@/components/student/StudentNav";

export default function StudentChatPage() {
  return (
    <main className="page-shell">
      <div className="mb-4">
        <p className="brand-kicker text-sm font-semibold uppercase tracking-[0.2em]">AI tutor</p>
        <h1 className="section-title mt-2">Ask EquipAI anything</h1>
      </div>
      <ChatTutor />
      <StudentNav />
    </main>
  );
}
