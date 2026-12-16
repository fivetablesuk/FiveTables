"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AboutNavDropdown } from "@/components/about-nav-dropdown";
import { MobileNav } from "@/components/mobile-nav";

const navLinkClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.65rem] leading-none tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[0.7rem] lg:text-[0.875rem] lg:tracking-normal lg:font-light lg:leading-normal";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-border bg-background/95 backdrop-blur-sm"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="site-nav relative mx-auto grid max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4 md:px-10 lg:gap-12">
        <Link
          href="/"
          className="site-wordmark relative z-[60] shrink-0 font-serif text-[0.85rem] leading-none tracking-[0.28em] text-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[0.95rem] md:text-[1.05rem]"
        >
          Five Tables
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-5 lg:flex lg:gap-9"
        >
          <Link href="/" className={navLinkClass}>
            Home
          </Link>
          <AboutNavDropdown />
          <Link href="/the-five-tables" className={navLinkClass}>
            The Five Tables
          </Link>
          <Link href="/experiences" className={navLinkClass}>
            Experiences
          </Link>
          <Link href="/apply" className={navLinkClass}>
            Register Your Interest
          </Link>
        </nav>

        <div className="relative z-[60] flex items-center justify-end gap-3">
          <Link
            href="/login"
            className="site-nav-login relative hidden shrink-0 items-center justify-center border border-border px-4 py-[0.7rem] text-[0.68rem] font-light tracking-[0.18em] text-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring lg:inline-flex"
          >
            Member Login
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
