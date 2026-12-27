"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Sparkles,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

// Simple props. Pass these from your auth state later.
type NavbarProps = {
  isLoggedIn?: boolean;
  userName?: string;
  userRole?: "customer" | "admin";
  onLogout?: () => void;
};

// Links everyone can see.
const publicLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/services" },
];

// The Dashboard link changes depending on the user's role.
function getDashboardPath(role: "customer" | "admin") {
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/customer";
}

// Return true when the link points to the page we are on.
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

// Turn a full name into initials, for example "SB".
function getInitials(name: string) {
  const parts = name.trim().split(" ");
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase() || "U";
}

export default function Navbar({
  isLoggedIn = false,
  userName = "User",
  userRole = "customer",
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardPath = getDashboardPath(userRole);

  // Build the navigation list based on whether the user is logged in.
  const links = isLoggedIn
    ? [
        ...publicLinks,
        { label: "Salon Details Page", href: "/salon-details" },
        { label: "Dashboard", href: dashboardPath },
      ]
    : publicLinks;

  // Simple style helper for desktop links.
  function desktopLinkClass(href: string) {
    if (isActive(pathname, href)) {
      return "text-[14px] font-semibold text-primary";
    }
    return "text-[14px] font-medium text-muted-foreground hover:text-foreground";
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-[66px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5">
          <Scissors
            className="size-8 text-[#795638] transition-transform duration-300 group-hover:rotate-[-15deg]"
            strokeWidth={1.8}
          />

          <span className="font-heading text-[25px] font-bold tracking-tight text-[#493522]">
            Salon<span className="text-[#A77B50]">Book</span>
          </span>
        </Link>

        {/* Desktop and tablet navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 md:flex lg:gap-6 xl:gap-[30px]"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              className={desktopLinkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}

          {isLoggedIn ? (
            /* Profile dropdown for logged-in users */
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open profile menu"
                className="flex items-center gap-2 rounded-full py-0.5 pr-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar size="sm" className="size-9">
                  <AvatarFallback className="bg-[#EADCC6] text-xs font-semibold text-primary">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium text-foreground xl:inline">
                  {userName}
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="w-56 rounded-xl border border-border bg-popover p-1.5 shadow-lg"
              >
                {/* User Name */}
                <p className="truncate px-2 py-2 text-sm font-semibold text-foreground">
                  {userName}
                </p>
                <DropdownMenuSeparator />

                {/* Dashboard (based on role) */}
                <DropdownMenuItem
                  render={<Link href={dashboardPath} />}
                  className="gap-2.5 rounded-lg px-2 py-2 text-sm text-foreground focus:bg-accent"
                >
                  <LayoutDashboard className="size-4 text-primary" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />

                {/* Logout */}
                <DropdownMenuItem
                  onClick={onLogout}
                  className="gap-2.5 rounded-lg px-2 py-2 text-sm text-muted-foreground focus:bg-accent focus:text-foreground"
                >
                  <LogOut className="size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Public auth buttons */
            <>
              <Link href="/sign-in" className={desktopLinkClass("/sign-in")}>
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-4 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-[#684B31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>

        {/* Mobile hamburger menu */}
        <div className="md:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex size-10 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[min(86vw,340px)] gap-0 border-l border-border p-0"
            >
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle className="font-heading text-2xl font-bold text-foreground">
                  SalonBook
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Navigation menu
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
                <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Menu
                </p>

                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-1"
                >
                  {links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={
                        isActive(pathname, link.href) ? "page" : undefined
                      }
                      onClick={() => setMenuOpen(false)}
                      className={
                        isActive(pathname, link.href)
                          ? "flex items-center justify-between rounded-xl bg-accent px-3 py-3 text-[15px] font-semibold text-primary"
                          : "flex items-center justify-between rounded-xl px-3 py-3 text-[15px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      }
                    >
                      {link.label}
                      <ChevronRight className="size-4 opacity-60" />
                    </Link>
                  ))}
                </nav>

                {/* Profile section at the bottom when logged in */}
                {isLoggedIn && (
                  <div className="mt-auto border-t border-border pt-5">
                    <div className="flex items-center gap-3 rounded-xl bg-accent/70 px-3 py-3">
                      <Avatar size="lg" className="size-10">
                        <AvatarFallback className="bg-[#EADCC6] text-sm font-semibold text-primary">
                          {getInitials(userName)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="truncate text-sm font-semibold text-foreground">
                        {userName}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-col gap-1">
                      <Link
                        href={dashboardPath}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <LayoutDashboard className="size-4 text-primary" />
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          onLogout?.();
                          setMenuOpen(false);
                        }}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <LogOut className="size-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Auth buttons at the bottom when logged out */}
              {!isLoggedIn && (
                <div className="mt-auto flex flex-col gap-2.5 border-t border-border p-4">
                  <Link
                    href="/sign-in"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-[#684B31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
