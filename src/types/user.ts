export type UserRole = "customer" | "admin";

// Field-level error messages on the Sign In form.
export type SignInFieldErrors = {
  email?: string;
  password?: string;
};

// Field-level errors shown for Sign Up rules that HTML cannot check
// (password letters, image files, and Better Auth server errors).
export type SignUpFieldErrors = {
  email?: string;
  password?: string;
  image?: string;
};

// The profile fields shown and edited on the My Profile page.
export type ProfileData = {
  name: string;
  email: string;
  phone: string;
  image: string;
};

// Basic user info read from the Better Auth session by the dashboard sidebar.
export type SessionUserSummary = {
  name?: string;
  image?: string | null;
};

// Props for the public navigation bar.
export type NavbarProps = {
  isLoggedIn?: boolean;
  userName?: string;
  userRole?: UserRole;
  onLogout?: () => void;
};

// Props shared by all role-based dashboard sidebars.
export type SidebarUserProps = {
  userName?: string;
  userImage?: string | null;
  onSignOut?: () => void;
};

// Props for the sidebar that chooses Admin or Customer links.
export type DashboardSidebarProps = SidebarUserProps & {
  role?: UserRole;
};

// One link in the Admin or Customer sidebar.
export type SidebarLink = {
  label: string;
  href: string;
  exact?: boolean;
  extraActivePrefixes?: string[];
  noActiveBackground?: boolean;
};

// Props for the shared sidebar shell used by both roles.
export type SidebarShellProps = SidebarUserProps & {
  links: SidebarLink[];
  roleLabel: "Customer" | "Admin";
};

export type AdminSidebarProps = SidebarUserProps;
export type CustomerSidebarProps = SidebarUserProps;