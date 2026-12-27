import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-semibold tracking-widest text-[#7A5C3E] uppercase">
        404
      </p>
      <h1 className="font-heading text-4xl font-bold text-[#3A2F26]">
        Page not found
      </h1>
      <p className="max-w-md text-sm text-[#6F5F51]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-xl bg-[#7A5C3E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#684B31]"
      >
        Back to Home
      </Link>
    </main>
  );
}
