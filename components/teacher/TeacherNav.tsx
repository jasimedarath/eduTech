import { BottomNav } from "@/components/ui/BottomNav";

export function TeacherNav() {
  return (
    <BottomNav
      items={[
        { href: "/teacher/dashboard", label: "Dashboard", icon: "📊" },
        { href: "/teacher/generate", label: "Generate", icon: "✨" },
        { href: "/teacher/students", label: "Students", icon: "👥" },
        { href: "/teacher/library", label: "Library", icon: "📚" },
      ]}
    />
  );
}
