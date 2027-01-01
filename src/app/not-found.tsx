import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found | SalonBook",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center border-b border-border bg-[#FBF7F0] px-5 py-16 text-center sm:px-8">
      <div className="flex w-full max-w-[560px] flex-col items-center">
        <p
          aria-hidden="true"
          className="font-heading text-[76px] leading-none font-bold text-primary sm:text-[96px]"
        >
          404
        </p>
        <h1 className="font-heading text-[30px] leading-[1.2] font-bold text-foreground sm:text-[36px]">
          Page not found
        </h1>
        <p className="mt-7 max-w-[500px] text-[15px] leading-[1.45] text-muted-foreground sm:text-[16px]">
          The page you are looking for does not exist. If you were opening a
          service, it may have been removed or is no longer available.
        </p>
        <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-[14px] bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-[#684B31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF7F0] sm:w-auto"
          >
            Go to Home
          </Link>
          <Link
            href="/services"
            className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border border-[#D9CBB4] bg-white px-6 text-[14px] font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF7F0] sm:w-auto"
          >
            Browse Services
          </Link>
        </div>
      </div>
    </main>
  );
}
