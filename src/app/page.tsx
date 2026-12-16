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
        <section className="home-hero relative flex items-center justify-center overflow-hidden">
          <Image
            src="/images/hero-dining.jpg"
            alt="Candlelit private dining table"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="hero-overlay" aria-hidden />
          <div className="home-hero-content relative z-10 text-center fade-up">
            <p className="eyebrow hero-eyebrow">
              A Private Community for Black Professionals
            </p>
            <h1 className="home-title">Five Tables</h1>
            <p className="home-tagline">The Calibre of Our Community.</p>
            <p className="hero-description">
              An invitation-led community across five sectors — good company and
              exceptional conversation.
            </p>
            <a href="#early-access" className="btn-gold">
              Join the Waiting List
            </a>
          </div>
        </section>

        <section
          id="sectors"
          className="sector-section home-tables"
          aria-labelledby="home-tables-title"
        >
          <div className="home-tables-heading">
            <p className="eyebrow">The Tables</p>
            <h2 id="home-tables-title">Five Sectors. One Community.</h2>
            <p className="home-tables-description">
              Every member has a professional home within Five Tables and access
              to a wider cross-sector community.
            </p>
          </div>
          <div className="sector-grid">
            {TABLES.map((table) => (
              <div key={table.numeral} className="sector-item">
                <p className="home-table-label">Table</p>
                <span>{table.numeral}</span>
                <div className="sector-rule" aria-hidden />
                <h3>{table.name}</h3>
              </div>
            ))}
          </div>
        </section>

        <section id="early-access" className="early-access">
          <div className="mx-auto max-w-2xl">
            <p className="eyebrow text-center">Early Access</p>
            <h2 className="waitlist-title">Join the Waiting List</h2>
            <p className="waitlist-description">
              Five Tables is by invitation. Share a few details and we will be in
              touch.
            </p>
            <WaitlistForm />
            <p className="mt-8 text-center text-xs leading-6 text-muted-foreground">
              Joining the waiting list does not guarantee an invitation.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
