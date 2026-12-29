import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Geist_Mono, Playfair_Display, Poppins } from "next/font/google";
import { Check, LoaderCircle, X } from "lucide-react";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SalonBook — Salon Appointment Booking",
  description: "Discover salon services and book your next appointment with SalonBook.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${playfairDisplay.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <Navbar />
        {children}
        <Footer />
        <Toaster
          position="top-right"
          theme="light"
          duration={4000}
          offset={20}
          mobileOffset={16}
          gap={10}
          style={
            {
              "--normal-bg": "#FFFDF9",
              "--normal-border": "#E6DAC6",
              "--normal-text": "#3A2F26",
              "--border-radius": "16px",
              "--width": "360px",
              fontFamily: "var(--font-poppins), sans-serif",
            } as CSSProperties
          }
          icons={{
            success: (
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#E7F0E4] text-[#4E7A56]">
                <Check className="size-4" strokeWidth={2.5} />
              </span>
            ),
            error: (
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#F8E7E1] text-[#A15442]">
                <X className="size-4" strokeWidth={2.5} />
              </span>
            ),
            loading: (
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#F3E9DB] text-[#7A5C3E]">
                <LoaderCircle className="size-4 animate-spin" />
              </span>
            ),
          }}
        />
      </body>
    </html>
  );
}
