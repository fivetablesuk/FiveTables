"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const navLinkClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.65rem] leading-none tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[0.7rem] lg:text-[0.875rem] lg:tracking-normal lg:font-light lg:leading-normal";

const dropLinkClass =
  "block px-5 py-3.5 text-left text-[0.78rem] font-light tracking-[0.02em] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:bg-secondary focus-visible:outline-none";

export function AboutNavDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className={navLinkClass}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        About
        <svg
          viewBox="0 0 12 8"
          className={`h-1.5 w-2.5 shrink-0 text-current transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          aria-hidden
        >
          <path
            d="M1 1.5L6 6.5L11 1.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        role="menu"
        className={`absolute top-full left-1/2 z-30 mt-4 w-[14rem] -translate-x-1/2 border border-border bg-background transition-all duration-200 ${
          open
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      >
        <Link
          href="/about"
          role="menuitem"
          className={dropLinkClass}
          onClick={() => setOpen(false)}
        >
          About Five Tables
        </Link>
        <Link
          href="/founding-table-hosts"
          role="menuitem"
          className={dropLinkClass}
          onClick={() => setOpen(false)}
        >
          Founding Table Hosts
        </Link>
      </div>
    </div>
  );
}
