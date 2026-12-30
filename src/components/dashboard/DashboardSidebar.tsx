"use client";

import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import AdminSidebar from "./AdminSidebar";
import CustomerSidebar from "./CustomerSidebar";

type DashboardSidebarProps = {
  role?: "customer" | "admin";
  userName?: string;
  onSignOut?: () => void;
};

export default function DashboardSidebar({
  role = "customer",
  userName,
  onSignOut,
}: DashboardSidebarProps) {
  const [sessionUser, setSessionUser] = useState<{
    name?: string;
    image?: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    authClient.getSession().then(({ data }) => {
      if (active && data?.user) {
        setSessionUser({ name: data.user.name, image: data.user.image });
      }
    });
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
