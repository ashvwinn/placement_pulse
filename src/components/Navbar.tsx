"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Drives" },
  { href: "/analytics", label: "Analytics" },
  { href: "/admin", label: "Import email" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E4E9] bg-white">
      <div className="h-1 w-full bg-[#142447]" />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-baseline gap-3 group">
          <span className="font-display text-lg font-extrabold tracking-tight text-[#142447]">
            PlacementPulse
          </span>
          <span className="hidden text-xs font-medium text-[#5B6474] sm:inline">
            Poornima University
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          {navItems.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/" || pathname.startsWith("/opportunities")
                : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#142447] text-white"
                    : "text-[#4B5565] hover:bg-[#F1F2F4] hover:text-[#142447]"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
