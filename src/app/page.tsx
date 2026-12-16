import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WaitlistForm } from "@/components/waitlist-form";

const TABLES = [
  { numeral: "I", name: "Medicine & Dentistry" },
  { numeral: "II", name: "Law & Legal Services" },
  { numeral: "III", name: "Banking, Finance & FinTech" },
  { numeral: "IV", name: "Technology & Engineering" },
  { numeral: "V", name: "Business & Leadership" },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteHeader />

      <main>
        {/* Hero — Lovable full-bleed dining */}
        <section
          id="home"
          className="relative flex min-h-[88svh] scroll-mt-16 items-center justify-center overflow-hidden sm:min-h-[92svh]"
        >
          <Image
            src="/images/hero-dining.jpg"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="veil absolute inset-0" aria-hidden />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/90"
            aria-hidden
          />

          <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-16 pt-24 text-center fade-up sm:px-6 sm:pb-20 sm:pt-28 md:px-10">
            <p className="eyebrow mx-auto mb-5 max-w-[20rem] sm:mb-6 sm:max-w-none">
              A Private Community for Black Professionals
            </p>
            <h1 className="display-caps mb-4 text-[clamp(2.4rem,10vw,5rem)] leading-[1.02] text-foreground sm:mb-5">
              Five&nbsp;Tables
            </h1>
            <p className="mb-5 font-serif text-lg italic text-foreground/90 sm:mb-6 sm:text-xl md:text-2xl">
              The Calibre of Our Community.
            </p>
            <p className="mx-auto mb-9 max-w-lg text-[0.875rem] font-light leading-7 text-muted-foreground sm:mb-10 sm:text-[0.95rem]">
              An invitation-led community across five sectors — good company and
              exceptional conversation.
            </p>
            <a href="#early-access" className="btn-gold">
              Join the Waiting List
            </a>
          </div>
        </section>

        {/* Tables — Lovable structure */}
        <section
          aria-label="Five Sectors. One Community."
          className="border-y border-border/70 bg-background px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24"
        >
          <div className="mx-auto max-w-5xl">
            <p className="eyebrow mb-4 text-center sm:mb-5">The Tables</p>
            <h2 className="mb-4 text-center font-serif text-[clamp(1.85rem,5vw,2.75rem)] font-normal text-foreground">
              Five Sectors. One Community.
            </h2>
            <div
              className="mx-auto mb-5 h-px w-12 bg-primary sm:mb-6"
              aria-hidden
            />
            <p className="mx-auto mb-12 max-w-xl text-center text-[0.875rem] font-light leading-7 text-muted-foreground sm:mb-14">
              Every member has a professional home within Five Tables and access
              to a wider cross-sector community.
            </p>
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-5 lg:gap-0">
              {TABLES.map((table, index) => (
                <div
                  key={table.numeral}
                  className={`flex flex-col items-center px-2 text-center ${
                    index > 0 ? "lg:border-l lg:border-border" : ""
                  }`}
                >
                  <p className="mb-3 text-[0.58rem] tracking-[0.28em] text-primary uppercase">
                    Table
                  </p>
                  <span className="mb-2 font-serif text-[2rem] font-light text-primary sm:text-[2.25rem]">
                    {table.numeral}
                  </span>
                  <div className="mb-3 h-px w-8 bg-primary" aria-hidden />
                  <h3 className="max-w-[10rem] font-serif text-[1.05rem] font-normal leading-snug text-foreground">
                    {table.name}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Early Access waitlist — Lovable copy */}
        <section
          id="early-access"
          className="scroll-mt-16 bg-background px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4 sm:mb-5">Early Access</p>
            <h2 className="mb-4 font-serif text-[clamp(1.85rem,6vw,2.75rem)] font-normal leading-[1.15] text-foreground">
              Join the Waiting List
            </h2>
            <div
              className="mx-auto mb-5 h-px w-10 bg-primary sm:mb-6"
              aria-hidden
            />
            <p className="mx-auto mb-10 max-w-md text-[0.875rem] font-light leading-7 text-muted-foreground sm:mb-12">
              Five Tables is by invitation. Share a few details and we will be in
              touch.
            </p>
            <WaitlistForm />
            <p className="mt-8 text-[0.75rem] font-light leading-6 text-muted-foreground">
              Joining the waiting list does not guarantee an invitation.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
