"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AboutNavDropdown } from "@/components/about-nav-dropdown";
import { MobileNav } from "@/components/mobile-nav";

const navLinkClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.875rem] font-light leading-normal tracking-normal text-muted-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showSolid = ready && scrolled;

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50">
      {/* Separate layer so backdrop-filter never traps fixed mobile menu */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 border-b transition-[background-color,border-color,opacity] duration-300 ${
          showSolid
            ? "border-border bg-background/95 opacity-100"
            : "border-transparent bg-transparent opacity-0"
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          showSolid ? "opacity-100 backdrop-blur-sm" : "opacity-0"
        }`}
      />

      <div className="site-nav relative mx-auto grid min-h-[56px] max-w-[1440px] grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:min-h-[68px] sm:gap-6 sm:px-6 sm:py-4 md:px-10 min-[901px]:grid-cols-[auto_1fr_auto] min-[901px]:gap-12">
        <Link
          href="/"
          className="site-wordmark relative z-[60] shrink-0 font-serif text-[0.82rem] leading-none tracking-[0.2em] text-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[1.05rem] sm:tracking-[0.28em]"
        >
          Five Tables
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-9 min-[901px]:flex"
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
            className="site-nav-login relative hidden shrink-0 items-center justify-center border border-border px-5 py-[0.7rem] text-[0.68rem] font-light tracking-[0.18em] text-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring min-[901px]:inline-flex"
          >
            Member Login
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
