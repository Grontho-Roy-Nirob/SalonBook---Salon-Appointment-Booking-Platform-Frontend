import Link from "next/link";

// Reusable style for the plain text links in each column.
const linkClass =
  "text-[14px] text-[#6F5F51] transition-colors hover:text-[#3A2F26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A5C3E] rounded-sm";

// Quick navigation links.
const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/services" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
];

// Social media links. Replace these with your real salon profiles.
const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "TikTok", href: "https://www.tiktok.com/" },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#F3EBDD]">
      <div className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-10 sm:px-8 lg:px-16 lg:pt-[60px]">
        {/* Five columns on desktop, two on tablet, one on mobile */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-[26px]">
          {/* Logo and short description */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="SalonBook home"
              className="font-heading text-[24px] leading-none font-bold tracking-[-0.02em] text-[#3A2F26] transition-opacity hover:opacity-80 sm:text-[25px]"
            >
              SalonBook
            </Link>
            <ul className="mt-5 w-max max-w-none list-disc space-y-2 pl-5 text-[14px] leading-[1.5] text-[#6F5F51]">
              <li className="whitespace-nowrap">
                Book your salon visit online.
              </li>
              <li className="whitespace-nowrap">Choose a service.</li>
              <li className="whitespace-nowrap">Pick a time.</li>
              <li className="whitespace-nowrap">Pay once it is confirmed.</li>
            </ul>
          </div>

          {/* Important navigation links */}
          <div>
            <h2 className="text-[15px] font-semibold text-[#3A2F26]">
              Quick links
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Salon contact information */}
          <div>
            <h2 className="text-[15px] font-semibold text-[#3A2F26]">
              Contact
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              <li>
                <a href="tel:+880171123456" className={linkClass}>
                  +880 171-123456
                </a>
              </li>
              <li>
                <a href="mailto:hello@salonbook.example" className={linkClass}>
                  hello@salonbook.example
                </a>
              </li>
            </ul>
          </div>

          {/* Salon address and opening hours */}
          <div>
            <h2 className="text-[15px] font-semibold text-[#3A2F26]">
              Address and hours
            </h2>
            <div className="mt-4 flex flex-col gap-2.5 text-[14px] leading-[1.4] text-[#6F5F51]">
              <p>
                House 717, Road 10,
                <br />
                Dhanmondi, Dhaka
              </p>
              <p>Mon to Sat: 10:00 AM to 8:00 PM</p>
              <p>Sun: 12:00 PM to 6:00 PM</p>
            </div>
          </div>

          {/* Social media links */}
          <div>
            <h2 className="text-[15px] font-semibold text-[#3A2F26]">
              Follow us
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 border-t border-[#E6DAC6] pt-6">
          <p className="text-[13px] text-[#6F5F51]">
            © {new Date().getFullYear()} SalonBook. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
