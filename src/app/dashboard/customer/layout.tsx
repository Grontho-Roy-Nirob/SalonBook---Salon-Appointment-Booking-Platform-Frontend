import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default function CustomerDashboardLayout({
  children,
}: LayoutProps<"/dashboard/customer">) {
  return (
    <div className="flex min-h-screen bg-[#F8F4EE]">
      <DashboardSidebar role="customer" />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
