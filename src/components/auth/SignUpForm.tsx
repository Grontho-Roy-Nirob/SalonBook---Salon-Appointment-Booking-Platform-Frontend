"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import type { SignUpFieldErrors } from "@/types/user";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PENDING_IMAGE_COOKIE = "sb_pending_image";
const REDIRECT_PATH = "/sign-in?registered=1";
const GOOGLE_REDIRECT_PATH = "/dashboard/customer";

// Matches Better Auth password messages like "Password is too short" or "too long".
const PASSWORD_PROBLEM_PATTERN = /password.*(short|long)|too short|too long/i;

function clearPendingImage() {
  document.cookie = `${PENDING_IMAGE_COOKIE}=; max-age=0; path=/`;
}

export default function SignUpForm() {
  const router = useRouter();

  // Form fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Loading and field-level error messages
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({});

  const busy = uploading || submitting || googleLoading;

  function clearError(field: keyof SignUpFieldErrors) {
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  // Clear any leftover image choice from an earlier Google attempt
  useEffect(() => {
    clearPendingImage();
  }, []);

  // Handle profile image selection
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    clearError("image");

    const selected = event.target.files?.[0] ?? null;

    if (!selected) {
      setFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setFile(null);
      setFieldErrors((previous) => ({
        ...previous,
        image: "Only JPG, PNG, WEBP, and GIF images are allowed.",
      }));
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setFile(null);
      setFieldErrors((previous) => ({
        ...previous,
        image: "Image must be smaller than 5 MB.",
      }));
      return;
    }

    setFile(selected);
  }

  // Upload the chosen file through our server route
  async function uploadSelectedFile(): Promise<string | null> {
    if (!file) return null;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data?.url) {
        const message = data?.error || "Image upload failed. Please try again.";
        const lowerMessage = message.toLowerCase();

        // File problems belong next to the image input; other errors use a toast
        const isFileProblem =
          lowerMessage.includes("only jpg") ||
          lowerMessage.includes("smaller than 5 mb") ||
          lowerMessage.includes("invalid") ||
          lowerMessage.includes("file type") ||
          lowerMessage.includes("size");

        if (isFileProblem) {
          setFieldErrors((previous) => ({ ...previous, image: message }));
        } else {
          toast.error(message);
        }

        return null;
      }

      return data.url;
    } catch {
      toast.error(
        "Image upload failed. Please check your connection and try again.",
      );
      return null;
    } finally {
      setUploading(false);
    }
  }

  // Email and password registration
  async function handleEmailSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});

    if (!/[A-Z]/.test(password)) {
      setFieldErrors({ password: "Password must contain one uppercase letter." });
      return;
    }

    if (!/[a-z]/.test(password)) {
      setFieldErrors({ password: "Password must contain one lowercase letter." });
      return;
    }

    setSubmitting(true);

    try {
      const image = imageMode === "url" ? imageUrl.trim() : await uploadSelectedFile();

      // Stop if image upload failed
      if (!image) {
        return;
      }

      const { error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        phoneNumber: phone.trim(),
        image,
      });

      // Show a helpful message under the right field for common sign-up errors
      if (error) {
        const message = error.message || "Sign up failed. Please try again.";
        const lowerMessage = message.toLowerCase();

        if (
          error.code === "USER_ALREADY_EXISTS" ||
          error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
          lowerMessage.includes("already exists") ||
          lowerMessage.includes("already registered")
        ) {
          setFieldErrors({
            email: "This email is already registered. Please sign in instead.",
          });
        } else if (
          error.code === "INVALID_EMAIL" ||
          lowerMessage.includes("invalid email")
        ) {
          setFieldErrors({ email: message });
        } else if (
          error.code === "PASSWORD_TOO_SHORT" ||
          PASSWORD_PROBLEM_PATTERN.test(message)
        ) {
          setFieldErrors({ password: message });
        } else {
          toast.error(message);
        }

        return;
      }

      router.push(REDIRECT_PATH);
    } catch {
      toast.error(
        "Something went wrong. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Google registration, carrying the chosen image across the redirect
  async function handleGoogleSignUp() {
    setFieldErrors({});
    setGoogleLoading(true);

    try {
      // Google does not use this form's fields, but we can pass along a chosen image
      let image: string | null = null;

      if (imageMode === "url") {
        image = imageUrl.trim() || null;
      } else if (file) {
        image = await uploadSelectedFile();

        // Stop if a file was chosen but the upload failed
        if (!image) {
          return;
        }
      }

      if (image) {
        document.cookie = `${PENDING_IMAGE_COOKIE}=${image}; max-age=600; path=/; SameSite=Lax`;
      }

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: GOOGLE_REDIRECT_PATH,
      });

      if (error) {
        toast.error(error.message || "Google sign up failed. Please try again.");
        clearPendingImage();
      }
    } catch {
      toast.error("Google sign up failed. Please try again.");
      clearPendingImage();
    } finally {
      setGoogleLoading(false);
    }
  }

  const inputClass = "h-11 rounded-[12px] border-border bg-background px-4 text-[14px] text-foreground md:text-[14px] placeholder:text-muted-foreground";

  const errorClass = "mt-1.5 text-[12px] text-destructive";

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4 py-6 sm:px-8">
      <div className="w-full max-w-[460px] rounded-[20px] border border-border bg-background px-6 py-8 sm:px-9 sm:py-9">
        <h1 className="text-center font-heading text-[32px] leading-tight font-bold text-foreground sm:text-[36px]">
          Create your account
        </h1>

        <p className="mt-2 text-center text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
          Join SalonBook to request and manage appointments.
        </p>

        <form onSubmit={handleEmailSignUp} className="mt-7 space-y-4">
          {/* Full Name */}
          <div>
            <label
              htmlFor="full-name"
              className="block text-[14px] font-semibold text-foreground"
            >
              Full name
            </label>

            <Input
              id="full-name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={fullName}
              required
              pattern=".*\S.*"
              title="Please enter your full name."
              onChange={(event) => setFullName(event.target.value)}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="phone"
              className="block text-[14px] font-semibold text-foreground"
            >
              Phone Number
            </label>

            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={phone}
              required
              pattern="01[3-9][0-9]{8}"
              title="Please enter a valid Bangladeshi phone number (01XXXXXXXXX)."
              onChange={(event) => setPhone(event.target.value)}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-[14px] font-semibold text-foreground"
            >
              Email
            </label>

            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              required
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

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-[14px] font-semibold text-foreground"
            >
              Password
            </label>

            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              required
              minLength={6}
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

            <div className="mt-2 space-y-0.5 text-[13px] leading-5 text-muted-foreground">
              <p>At least 6 characters</p>
              <p>One uppercase letter</p>
              <p>One lowercase letter</p>
            </div>
          </div>

          {/* Profile Image */}
          <div>
            <p className="text-[14px] font-semibold text-foreground">
              Profile image
            </p>

            <div className="mt-2.5 flex gap-2.5">
              <Button
                type="button"
                variant={imageMode === "upload" ? "default" : "outline"}
                onClick={() => {
                  setImageMode("upload");
                  clearError("image");
                }}
                className="h-9 rounded-full px-5 text-[13px] font-semibold"
              >
                Upload image
              </Button>

              <Button
                type="button"
                variant={imageMode === "url" ? "default" : "outline"}
                onClick={() => {
                  setImageMode("url");
                  clearError("image");
                }}
                className="h-9 rounded-full px-5 text-[13px] font-semibold"
              >
                Image URL
              </Button>
            </div>

            {imageMode === "upload" ? (
              <div className="mt-3 flex h-11 items-center rounded-[12px] border border-border bg-background px-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  required
                  onChange={handleFileChange}
                  disabled={busy}
                  className="w-full text-[13px] text-foreground"
                />
              </div>
            ) : (
              <Input
                type="url"
                placeholder="Paste image URL"
                value={imageUrl}
                required
                pattern="https?://.*"
                title="Please enter a valid image URL starting with http:// or https://."
                onChange={(event) => {
                  setImageUrl(event.target.value);
                  clearError("image");
                }}
                disabled={busy}
                aria-invalid={!!fieldErrors.image}
                className={`mt-3 ${inputClass}`}
              />
            )}

            {fieldErrors.image && (
              <p role="alert" className={errorClass}>
                {fieldErrors.image}
              </p>
            )}
          </div>

          {/* Sign Up Button */}
          <Button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-[12px] text-[15px] font-semibold"
          >
            {submitting ? "Signing up..." : "Sign Up"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[13px] text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Google Sign Up */}
        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignUp}
          disabled={busy}
          className="h-11 w-full gap-2.5 rounded-[12px] border-[#E2D2BE] bg-[#F3EADF] text-[15px] font-semibold text-foreground transition-colors hover:bg-[#EBDFCE]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-[18px] shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.32v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58V6.61H1.32a12 12 0 0 0 0 10.78l3.97-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.36.61 4.61 1.8l3.46-3.46C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.32 6.61l3.97 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
            />
          </svg>

          {googleLoading ? "Redirecting..." : "Continue with Google"}
        </Button>

        <p className="mt-5 text-center text-[13px] text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
