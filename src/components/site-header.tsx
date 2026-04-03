"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/data/catalog";
import { Icon } from "@/components/icons";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0d0d0d]/78 backdrop-blur-xl">
      <div className="editorial-shell flex h-20 items-center justify-between gap-6">
        <Link className="font-display text-2xl font-black uppercase tracking-[-0.08em]" href="/">
          Kinetic
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                className={`font-display text-[11px] font-bold uppercase tracking-[0.22em] transition-colors ${
                  active ? "text-[#cbbeff]" : "text-white/55 hover:text-white"
                }`}
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-5 text-white/70">
          <button aria-label="Search" className="transition hover:text-[#cbbeff]">
            <Icon className="h-4 w-4" name="search" />
          </button>
          <Link aria-label="Account" className="transition hover:text-[#cbbeff]" href="/account">
            <Icon className="h-4 w-4" name="user" />
          </Link>
          <Link
            aria-label="Cart"
            className="relative transition hover:text-[#cbbeff]"
            href="/cart"
          >
            <Icon className="h-4 w-4" name="bag" />
            <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-[#9d85ff]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
