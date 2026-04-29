import { BottomNav } from "@/components/ui/BottomNav";

export function StudentNav() {
  return (
    <BottomNav
      items={[
        { href: "/student/chat", label: "Chat", icon: "🤖" },
        { href: "/student/topics", label: "Topics", icon: "📚" },
        { href: "/student/practice", label: "Practice", icon: "🎯" },
        { href: "/student/progress", label: "Progress", icon: "📈" },
      ]}
    />
  );
}
