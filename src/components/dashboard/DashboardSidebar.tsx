"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import type {
  DashboardSidebarProps,
  SessionUserSummary,
} from "@/types/user";
import AdminSidebar from "./AdminSidebar";
import CustomerSidebar from "./CustomerSidebar";

export default function DashboardSidebar({
  role = "customer",
  userName,
  onSignOut,
}: DashboardSidebarProps) {
  const [sessionUser, setSessionUser] = useState<SessionUserSummary | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    async function loadSessionUser() {
      const { data } = await authClient.getSession();
      if (active && data?.user) {
        setSessionUser({ name: data.user.name, image: data.user.image });
      }
    }

    loadSessionUser();
    return () => {
      active = false;
    };
  }, []);

  const displayName = userName ?? sessionUser?.name;
  const userImage = sessionUser?.image ?? null;

  if (role === "admin") {
    return (
      <AdminSidebar
        userName={displayName}
        userImage={userImage}
        onSignOut={onSignOut}
      />
    );
  }

  return (
    <CustomerSidebar
      userName={displayName}
      userImage={userImage}
      onSignOut={onSignOut}
    />
  );
}
