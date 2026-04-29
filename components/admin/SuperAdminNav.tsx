import { BottomNav } from "@/components/ui/BottomNav";

export function SuperAdminNav() {
  return (
    <BottomNav
      items={[
        { href: "/super-admin/dashboard", label: "Overview", icon: "S" },
        { href: "/super-admin/tenants", label: "Schools", icon: "S" },
        { href: "/super-admin/admins", label: "Admins", icon: "A" },
        { href: "/super-admin/teachers", label: "Teachers", icon: "R" },
      ]}
    />
  );
}
