"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const linkClass =
  "block border-b border-border py-4 text-[0.8rem] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring";

const subLinkClass =
  "block py-3 pl-1 text-[0.72rem] font-light tracking-[0.08em] text-muted-foreground transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring";

const navItems = [
  { href: "/the-five-tables", label: "The Five Tables" },
  { href: "/experiences", label: "Experiences" },
  { href: "/apply", label: "Register Your Interest" },
] as const;

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setAboutOpen(false);
  }, [open]);

  function close() {
    setOpen(false);
  }

  const menu =
    mounted &&
    createPortal(
      <div
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-0 z-[100] bg-background transition-[opacity,visibility] duration-300 ease-out min-[901px]:hidden ${
          open
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div className="flex h-dvh flex-col px-5 pt-[4.75rem] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
          <nav
            aria-label="Primary mobile"
            className={`mx-auto flex w-full max-w-sm flex-1 flex-col overflow-y-auto overscroll-contain transition-transform duration-300 ease-out ${
              open ? "translate-y-0" : "translate-y-3"
            }`}
          >
            <div className="border-t border-border">
              <Link href="/" className={linkClass} onClick={close}>
                Home
              </Link>
            </div>

            <div className="border-b border-border">
              <button
                type="button"
                className={`${linkClass} flex w-full items-center justify-between border-b-0 text-left`}
                aria-expanded={aboutOpen}
                onClick={() => setAboutOpen((value) => !value)}
              >
                About
                <svg
                  viewBox="0 0 12 8"
                  className={`h-1.5 w-2.5 shrink-0 text-current transition-transform duration-200 ${
                    aboutOpen ? "rotate-180" : ""
                  }`}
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
                className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
                  aboutOpen ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="border-t border-border/60 pb-2">
                  <Link href="/about" className={subLinkClass} onClick={close}>
                    About Five Tables
                  </Link>
                  <Link
                    href="/founding-table-hosts"
                    className={subLinkClass}
                    onClick={close}
                  >
                    Founding Table Hosts
                  </Link>
                </div>
              </div>
            </div>

            {navItems.map((item) => (
              <div key={item.href} className="border-b border-border">
                <Link
                  href={item.href}
                  className={`${linkClass} border-b-0`}
                  onClick={close}
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>

          <div className="mx-auto flex w-full max-w-sm flex-col gap-3 pt-6">
            <Link
              href="/login"
              onClick={close}
              className="inline-flex min-h-12 w-full items-center justify-center border border-border px-5 py-3.5 text-[0.68rem] tracking-[0.18em] text-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Member Login
            </Link>
            <Link
              href="/apply"
              onClick={close}
              className="inline-flex min-h-12 w-full items-center justify-center bg-primary px-5 py-3.5 text-[0.68rem] tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Register Your Interest
            </Link>
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <div className="min-[901px]:hidden">
      <button
        type="button"
        className="relative z-[110] flex h-11 w-11 items-center justify-center text-primary transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="relative block h-3.5 w-5" aria-hidden>
          <span
            className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ease-out ${
              open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute top-1/2 left-0 block h-px w-full -translate-y-1/2 bg-current transition-opacity duration-200 ${
              open ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ease-out ${
              open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
            }`}
          />
        </span>
      </button>
      {menu}
    </div>
  );
}
