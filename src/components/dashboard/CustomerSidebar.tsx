"use client";

import SidebarShell, { type SidebarLink } from "./SidebarShell";

const links: SidebarLink[] = [
  {
    label: "Overview",
    href: "/dashboard/customer",
    exact: true,
    noActiveBackground: true,
  },
  { label: "My Appointments", href: "/dashboard/customer/appointments" },
  { label: "My Profile", href: "/dashboard/customer/profile" },
];

type CustomerSidebarProps = {
  userName?: string;
  userImage?: string | null;
  onSignOut?: () => void;
};

export default function CustomerSidebar({
  userName,
  userImage,
  onSignOut,
}: CustomerSidebarProps) {
  return (
    <SidebarShell
      links={links}
      userName={userName}
      userImage={userImage}
      roleLabel="Customer"
      onSignOut={onSignOut}
    />
  );
}
