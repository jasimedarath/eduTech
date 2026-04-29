import { BottomNav } from "@/components/ui/BottomNav";

export function AdminNav() {
  return (
    <BottomNav
      items={[
        { href: "/admin/dashboard", label: "Overview", icon: "O" },
        { href: "/admin/users", label: "Users", icon: "U" },
        { href: "/admin/tenant", label: "School", icon: "S" },
        { href: "/admin/teachers", label: "Teachers", icon: "R" },
      ]}
    />
  );
}
