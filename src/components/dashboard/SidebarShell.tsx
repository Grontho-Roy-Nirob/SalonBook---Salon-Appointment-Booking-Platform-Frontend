"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DoorOpen, LoaderCircle, LogOut, Menu } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";

// The link shape used by AdminSidebar and CustomerSidebar
export type SidebarLink = {
  label: string;
  href: string;
  exact?: boolean;
  extraActivePrefixes?: string[];
  noActiveBackground?: boolean;
};

type SidebarShellProps = {
  links: SidebarLink[];
  userName?: string;
  userImage?: string | null;
  roleLabel: "Customer" | "Admin";
  onSignOut?: () => void;
};

// Shared classes for both desktop and mobile sidebar links
const itemClass =
  "relative flex h-11 items-center rounded-[12px] px-4 text-[14px] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const indicatorClass =
  "pointer-events-none absolute left-1.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[#A77B50] transition-all duration-200 ease-out";

function getLinkClass(
  isActive: boolean,
  isHovered: boolean,
  noActiveBackground = false,
) {
  const textClass = isActive
    ? "font-semibold text-[#3A2F26]"
    : `font-medium ${isHovered ? "text-[#3A2F26]" : "text-[#6F5F51]"}`;

  let backgroundClass = "bg-transparent";
  if (isActive && !noActiveBackground) {
    backgroundClass = "bg-[#F3EBDD]";
  } else if (isHovered) {
    // Subtle warm beige surface with a soft inset border on hover
    backgroundClass = "bg-[#F8F4EE] shadow-[inset_0_0_0_1px_#E6DAC6]";
  }

  return `${itemClass} ${backgroundClass} ${textClass}`;
}

function getIndicatorClass(show?: boolean) {
  return `${indicatorClass} ${show ? "scale-y-100 opacity-100" : "scale-y-50 opacity-0"}`;
}

function getActiveHref(pathname: string, links: SidebarLink[]) {
  const current = pathname.replace(/\/+$/, "") || "/";

  const matches = links.filter((link) => {
    if (link.exact) return current === link.href;

    const prefixes = [link.href, ...(link.extraActivePrefixes ?? [])].map(
      (prefix) => prefix.replace(/\/+$/, ""),
    );

    return prefixes.some(
      (prefix) => current === prefix || current.startsWith(`${prefix}/`),
    );
  });

  // An exact match wins; otherwise use the most specific (longest) match.
  const exact = matches.find((link) => current === link.href);
  const active =
    exact ?? matches.sort((a, b) => b.href.length - a.href.length)[0];

  return active?.href;
}

export default function SidebarShell({
  links,
  userName = "User",
  userImage,
  roleLabel,
  onSignOut,
}: SidebarShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  // Only one link is active at a time, based on the current pathname.
  const activeHref = getActiveHref(pathname, links);

  // First letter of the name, shown when there is no profile image
  const initial = userName.trim().charAt(0).toUpperCase() || "U";

  // Sign out with Better Auth, then go back to the home page
  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Could not sign out. Please try again.");
        setIsSigningOut(false);
        return;
      }

      setOpen(false);
      onSignOut?.();
      toast.success("You have been signed out successfully.", {
        icon: (
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#EADCC6] text-[#7A5C3E]">
            <DoorOpen className="size-4" strokeWidth={2.5} />
          </span>
        ),
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong while signing out. Please try again.");
      setIsSigningOut(false);
    }
  }

  return (
    <>
      {/* Desktop: static left sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-[#E6DAC6] bg-background px-5 py-7 md:flex">
        <div className="px-1">
          <div className="flex items-center gap-3.5">
            <Avatar className="size-12 border-0 after:hidden">
              {userImage ? <AvatarImage src={userImage} alt={userName} /> : null}
              <AvatarFallback className="bg-[#EADCC6] text-[16px] font-semibold text-[#3A2F26]">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-[#3A2F26]">
                {userName}
              </p>
              <p className="text-[13px] text-[#6F5F51]">{roleLabel}</p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <nav aria-label={`${roleLabel} dashboard`} className="flex flex-col gap-1.5">
            {links.map((link) => {
              const isActive = link.href === activeHref;
              const isHovered = hoveredHref === link.href;
              const showIndicator =
                isHovered && (!isActive || link.noActiveBackground);

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  onMouseLeave={() => setHoveredHref(null)}
                  onClick={() => setHoveredHref(null)}
                  className={getLinkClass(
                    isActive,
                    isHovered,
                    link.noActiveBackground,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={getIndicatorClass(showIndicator)}
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#E6DAC6] pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-busy={isSigningOut}
            className="group flex h-[52px] w-full items-center gap-3.5 rounded-2xl border border-[#F6C9C4] bg-[#FEECEB] px-3.5 shadow-[0_1px_2px_rgba(120,30,25,0.04)] transition-all duration-200 ease-out hover:border-[#B02822] hover:bg-[#C8322B] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAD6D2] text-[#C8322B] transition-colors duration-200 group-hover:bg-white/15 group-hover:text-[#FFFDF9]">
              {isSigningOut ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <LogOut className="size-5" />
              )}
            </span>
            <span className="text-[15px] font-semibold text-[#C8322B] transition-colors duration-200 group-hover:text-[#FFFDF9]">
              {isSigningOut ? "Signing out..." : "Sign Out"}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile: compact bar + Sheet drawer */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E6DAC6] bg-background px-4 py-3 md:hidden">
        <div className="min-w-0">
          <div className="flex items-center gap-3.5">
            <Avatar className="size-12 border-0 after:hidden">
              {userImage ? <AvatarImage src={userImage} alt={userName} /> : null}
              <AvatarFallback className="bg-[#EADCC6] text-[16px] font-semibold text-[#3A2F26]">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-[#3A2F26]">
                {userName}
              </p>
              <p className="text-[13px] text-[#6F5F51]">{roleLabel}</p>
            </div>
          </div>
        </div>

        <Sheet
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) setHoveredHref(null);
          }}
        >
          <SheetTrigger
            aria-label="Open navigation menu"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-[#3A2F26] transition-colors hover:bg-[#F8F4EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Menu className="size-5" />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-[min(86vw,300px)] gap-0 border-r border-[#E6DAC6] bg-background p-0"
          >
            <SheetHeader className="border-b border-[#E6DAC6] px-5 py-6 text-left">
              <SheetTitle className="sr-only">{roleLabel} dashboard</SheetTitle>
              <SheetDescription className="sr-only">Navigation menu</SheetDescription>
              <div className="flex items-center gap-3.5">
                <Avatar className="size-12 border-0 after:hidden">
                  {userImage ? <AvatarImage src={userImage} alt={userName} /> : null}
                  <AvatarFallback className="bg-[#EADCC6] text-[16px] font-semibold text-[#3A2F26]">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[#3A2F26]">
                    {userName}
                  </p>
                  <p className="text-[13px] text-[#6F5F51]">{roleLabel}</p>
                </div>
              </div>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
              <nav aria-label={`${roleLabel} dashboard`} className="flex flex-col gap-1.5">
                {links.map((link) => {
                  const isActive = link.href === activeHref;
                  const isHovered = hoveredHref === link.href;
                  const showIndicator =
                    isHovered && (!isActive || link.noActiveBackground);

                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onMouseEnter={() => setHoveredHref(link.href)}
                      onMouseLeave={() => setHoveredHref(null)}
                      onClick={() => {
                        setHoveredHref(null);
                        setOpen(false);
                      }}
                      className={getLinkClass(
                        isActive,
                        isHovered,
                        link.noActiveBackground,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={getIndicatorClass(showIndicator)}
                      />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-[#E6DAC6] px-5 py-4">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                aria-busy={isSigningOut}
                className="group flex h-[52px] w-full items-center gap-3.5 rounded-2xl border border-[#F6C9C4] bg-[#FEECEB] px-3.5 shadow-[0_1px_2px_rgba(120,30,25,0.04)] transition-all duration-200 ease-out hover:border-[#B02822] hover:bg-[#C8322B] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAD6D2] text-[#C8322B] transition-colors duration-200 group-hover:bg-white/15 group-hover:text-[#FFFDF9]">
                  {isSigningOut ? (
                    <LoaderCircle className="size-5 animate-spin" />
                  ) : (
                    <LogOut className="size-5" />
                  )}
                </span>
                <span className="text-[15px] font-semibold text-[#C8322B] transition-colors duration-200 group-hover:text-[#FFFDF9]">
                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </span>
              </button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
