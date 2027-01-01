"use client";

import SidebarShell, { type SidebarLink } from "./SidebarShell";

const links: SidebarLink[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    exact: true,
    noActiveBackground: true,
  },
  { label: "Manage Services", href: "/dashboard/admin/services", exact: true },
  {
    label: "Add Service",
    href: "/dashboard/admin/services/add",
    extraActivePrefixes: ["/dashboard/admin/services/"],
  },
  {
    label: "Manage Appointments",
    href: "/dashboard/admin/appointments",
  },
  { label: "Manage Users", href: "/dashboard/admin/users" },
  { label: "Transactions", href: "/dashboard/admin/transactions" },
  { label: "My Profile", href: "/dashboard/admin/profile" },
];

type AdminSidebarProps = {
  userName?: string;
  userImage?: string | null;
  onSignOut?: () => void;
};

export default function AdminSidebar({
  userName,
  userImage,
  onSignOut,
}: AdminSidebarProps) {
  return (
    <SidebarShell
      links={links}
      userName={userName}
      userImage={userImage}
      roleLabel="Admin"
      onSignOut={onSignOut}
    />
  );
}
