import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "PlacementPulse — Poornima University",
  description:
    "Campus placement drives, eligibility matching, and hiring insights for Poornima University students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F7F5] text-[#142447]">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-[#E2E4E9] bg-white py-4">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 text-xs text-[#5B6474] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <span>PlacementPulse for Poornima University, Jaipur</span>
            <span>Training and Placement Cell Assistant</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
