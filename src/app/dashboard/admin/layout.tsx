import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default function AdminDashboardLayout({
  children,
}: LayoutProps<"/dashboard/admin">) {
  return (
    <div className="flex min-h-screen bg-[#F8F4EE]">
      <DashboardSidebar role="admin" />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
