"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Hand } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

type FieldErrors = Partial<Record<"email" | "password", string>>;

function getDashboardPath(role?: string | null) {
  return role === "admin" ? "/dashboard/admin" : "/dashboard/customer";
}

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const noticeShown = useRef(false);

  function clearError(field: keyof FieldErrors) {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  useEffect(() => {
    if (noticeShown.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("registered")) {
      noticeShown.current = true;
      window.history.replaceState({}, "", "/sign-in");
      toast.success("Account created successfully! Please sign in.");
    } else if (params.has("error")) {
      noticeShown.current = true;
      window.history.replaceState({}, "", "/sign-in");
      toast.error("Google authentication failed. Please try again.");
    }
  }, []);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});

    const errors: FieldErrors = {};
    if (!email.trim()) errors.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) errors.password = "Please enter your password.";
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (error) {
        const message = error.message || "Invalid email or password.";
        if (
          error.code === "INVALID_EMAIL_OR_PASSWORD" ||
          error.code === "INVALID_PASSWORD" ||
          /invalid email or password|invalid password|incorrect password/i.test(message)
        ) {
          setFieldErrors({ password: "Invalid email or password. Please try again." });
        } else if (
          error.code === "EMAIL_NOT_VERIFIED" ||
          /not verified|verify your email/i.test(message)
        ) {
          setFieldErrors({ email: "Please verify your email before signing in." });
        } else {
          toast.error(message);
        }
        return;
      }

      const { data: session, error: sessionError } = await authClient.getSession();
      if (sessionError || !session?.user) {
        toast.error("Could not load your session. Please sign in again.");
        return;
      }

      toast.success("Welcome back! You have signed in successfully.", {
        icon: (
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#F3EBDD] text-[#7A5C3E]">
            <Hand className="size-4" strokeWidth={2.5} />
          </span>
        ),
      });
      router.push(getDashboardPath((session.user as { role?: string }).role));
    } catch {
      toast.error("Something went wrong. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "h-11 rounded-[12px] border-border bg-background px-4 text-[14px] text-foreground md:text-[14px] placeholder:text-muted-foreground";
  const errorClass = "mt-1.5 text-[12px] text-destructive";

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4 py-6 sm:px-8">
      <div className="w-full max-w-[460px] rounded-[20px] border border-border bg-background px-6 py-8 sm:px-9 sm:py-9">
        <h1 className="text-center font-heading text-[32px] leading-tight font-bold text-foreground sm:text-[36px]">
          Welcome back
        </h1>
        <p className="mt-2 text-center text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
          Sign in to manage your appointments.
        </p>

        <form onSubmit={handleSignIn} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-[14px] font-semibold text-foreground">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              aria-invalid={!!fieldErrors.email}
              className={`mt-1.5 ${inputClass}`}
            />
            {fieldErrors.email && (
              <p role="alert" className={errorClass}>
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-[14px] font-semibold text-foreground">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              aria-invalid={!!fieldErrors.password}
              className={`mt-1.5 ${inputClass}`}
            />
            {fieldErrors.password && (
              <p role="alert" className={errorClass}>
                {fieldErrors.password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-[12px] text-[15px] font-semibold"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-[13px] text-muted-foreground">
          New to SalonBook?{" "}
          <Link href="/sign-up" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
