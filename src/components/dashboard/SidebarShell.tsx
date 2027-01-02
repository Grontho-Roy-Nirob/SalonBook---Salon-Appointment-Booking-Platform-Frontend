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
import type { SidebarLink, SidebarShellProps } from "@/types/user";

const linkBaseClass = "relative flex h-11 items-center rounded-[12px] px-4 text-[14px] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const indicatorBaseClass = "pointer-events-none absolute left-1.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[#A77B50] transition-all duration-200 ease-out";

// Remove trailing "/" so "/admin/" and "/admin" are treated the same.
function removeTrailingSlash(path: string) {
  while (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path || "/";
}

// Check if one sidebar link matches the current page.
function isLinkActive(current: string, link: SidebarLink) {
  if (link.exact) {
    return current === link.href;
  }

  // Normal links also match child pages, e.g. "/dashboard/admin/services/5/edit".
  const path = removeTrailingSlash(link.href);
  if (current === path || current.startsWith(path + "/")) {
    return true;
  }

  // Some links also highlight for extra paths.
  const extraPaths = link.extraActivePrefixes ?? [];
  for (const extraPath of extraPaths) {
    const prefix = removeTrailingSlash(extraPath);
    if (current === prefix || current.startsWith(prefix + "/")) {
      return true;
    }
  }

  return false;
}

// Find the one link that should be highlighted for the current URL.
function findActiveHref(pathname: string, links: SidebarLink[]) {
  const current = removeTrailingSlash(pathname);
  let activeHref: string | undefined;

  for (const link of links) {
    if (!isLinkActive(current, link)) {
      continue;
    }

    // An exact page match always wins.
    if (current === link.href) {
      return link.href;
    }

    // Otherwise keep the longest (most specific) matching link.
    if (!activeHref || link.href.length > activeHref.length) {
      activeHref = link.href;
    }
  }

  return activeHref;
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

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const activeHref = findActiveHref(pathname, links);
  const initial = userName.trim().charAt(0).toUpperCase() || "U";

  // Sign out with Better Auth, then go back to the home page.
  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSigningOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Could not sign out. Please try again.");
        setSigningOut(false);
        return;
      }

      // Success: close the drawer, notify the user, and redirect home.
      setDrawerOpen(false);

      if (onSignOut) {
        onSignOut();
      }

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
      setSigningOut(false);
    }
  }

  // Build the links once and reuse them in both the desktop and mobile sidebars.
  const navLinks = links.map((link) => {
    const isActive = link.href === activeHref;
    const isHovered = hoveredHref === link.href;

    // Active links are bold; hovered links only get darker text.
    let textClass = "font-medium text-[#6F5F51]";
    if (isActive) {
      textClass = "font-semibold text-[#3A2F26]";
    } else if (isHovered) {
      textClass = "font-medium text-[#3A2F26]";
    }

    let backgroundClass = "bg-transparent";
    if (isActive && !link.noActiveBackground) {
      backgroundClass = "bg-[#F3EBDD]";
    } else if (isHovered) {
      backgroundClass = "bg-[#F8F4EE] shadow-[inset_0_0_0_1px_#E6DAC6]";
    }

    let indicatorClass = "scale-y-50 opacity-0";
    if (isHovered && (!isActive || link.noActiveBackground)) {
      indicatorClass = "scale-y-100 opacity-100";
    }

    return (
      <Link
        key={link.label}
        href={link.href}
        aria-current={isActive ? "page" : undefined}
        onMouseEnter={() => setHoveredHref(link.href)}
        onMouseLeave={() => setHoveredHref(null)}
        onClick={() => {
          setHoveredHref(null);
          setDrawerOpen(false); // Also closes the mobile drawer after navigating.
        }}
        className={`${linkBaseClass} ${backgroundClass} ${textClass}`}
      >
        <span
          aria-hidden="true"
          className={`${indicatorBaseClass} ${indicatorClass}`}
        />
        {link.label}
      </Link>
    );
  });

  // Profile avatar, name, and role — shown in both sidebars.
  const profile = (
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
  );

  // Sign-out button — shown at the bottom of both sidebars.
  const signOutButton = (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      aria-busy={signingOut}
      className="group flex h-[52px] w-full items-center gap-3.5 rounded-2xl border border-[#F6C9C4] bg-[#FEECEB] px-3.5 shadow-[0_1px_2px_rgba(120,30,25,0.04)] transition-all duration-200 ease-out hover:border-[#B02822] hover:bg-[#C8322B] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAD6D2] text-[#C8322B] transition-colors duration-200 group-hover:bg-white/15 group-hover:text-[#FFFDF9]">
        {signingOut ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <LogOut className="size-5" />
        )}
      </span>
      <span className="text-[15px] font-semibold text-[#C8322B] transition-colors duration-200 group-hover:text-[#FFFDF9]">
        {signingOut ? "Signing out..." : "Sign Out"}
      </span>
    </button>
  );

  return (
    <>
      {/* Desktop: static left sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-[#E6DAC6] bg-background px-5 py-7 md:flex">
        <div className="px-1">{profile}</div>

        <div className="mt-8">
          <nav
            aria-label={`${roleLabel} dashboard`}
            className="flex flex-col gap-1.5"
          >
            {navLinks}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#E6DAC6] pt-4">
          {signOutButton}
        </div>
      </aside>

      {/* Mobile: compact bar + Sheet drawer */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E6DAC6] bg-background px-4 py-3 md:hidden">
        <div className="min-w-0">{profile}</div>

        <Sheet
          open={drawerOpen}
          onOpenChange={(drawerIsOpen) => {
            setDrawerOpen(drawerIsOpen);
            // Clear hover state when the drawer closes.
            if (!drawerIsOpen) {
              setHoveredHref(null);
            }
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
              <SheetDescription className="sr-only">
                Navigation menu
              </SheetDescription>
              {profile}
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
              <nav
                aria-label={`${roleLabel} dashboard`}
                className="flex flex-col gap-1.5"
              >
                {navLinks}
              </nav>
            </div>

            <div className="border-t border-[#E6DAC6] px-5 py-4">
              {signOutButton}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}