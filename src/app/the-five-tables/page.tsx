import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "The Five Tables",
  description:
    "Five Sectors. One Community. — every member has a professional home within Five Tables.",
};

const TABLES = [
  { numeral: "I", name: "Medicine & Dentistry" },
  { numeral: "II", name: "Law & Legal Services" },
  { numeral: "III", name: "Banking, Finance & FinTech" },
  { numeral: "IV", name: "Technology & Engineering" },
  { numeral: "V", name: "Business & Leadership" },
] as const;

export default function TheFiveTablesPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main>
        <section className="px-4 pb-16 pt-[8.5rem] text-center sm:px-6 sm:pb-20 sm:pt-40 md:px-10">
          <div className="mx-auto max-w-[52rem]">
            <p className="mb-6 text-[0.65rem] font-normal tracking-[0.42em] text-primary uppercase sm:mb-7">
              The Tables
            </p>
            <h1 className="mb-6 font-serif text-[clamp(2.2rem,5.5vw,3.5rem)] font-normal leading-[1.12] text-[#F5F0E8] sm:mb-7">
              Five Sectors. One Community.
            </h1>
            <p className="mx-auto max-w-[36rem] text-[0.92rem] font-light leading-[1.75] text-[#B8B2A6]">
              Every member has a professional home within Five Tables and access
              to a wider cross-sector community.
            </p>
          </div>

          <div className="mx-auto mt-14 w-full max-w-[68rem] border border-white/[0.12] sm:mt-16 md:mt-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              {TABLES.map((table, index) => (
                <article
                  key={table.numeral}
                  className={`flex flex-col items-center px-5 py-10 text-center sm:px-4 sm:py-12 md:px-5 md:py-14 ${
                    index > 0 ? "border-t border-white/[0.12] sm:border-t-0" : ""
                  } ${
                    index % 2 === 1 ? "sm:border-l sm:border-white/[0.12]" : ""
                  } ${
                    index > 0
                      ? "lg:border-t-0 lg:border-l lg:border-white/[0.12]"
                      : "lg:border-l-0"
                  } ${index === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
                >
                  <p className="mb-4 text-[0.58rem] font-normal tracking-[0.36em] text-primary uppercase">
                    Table
                  </p>
                  <span className="mb-5 font-serif text-[2.75rem] font-light leading-none text-primary sm:text-[3rem]">
                    {table.numeral}
                  </span>
                  <div className="mb-5 h-px w-8 bg-primary" aria-hidden />
                  <h2 className="max-w-[11rem] font-serif text-[1.05rem] font-normal leading-snug text-[#F5F0E8] sm:text-[1.1rem]">
                    {table.name}
                  </h2>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.12] px-4 py-20 text-center sm:px-6 sm:py-24 md:px-10 md:py-28">
          <div className="mx-auto max-w-[40rem]">
            <p className="mb-7 text-[0.65rem] font-normal tracking-[0.42em] text-[#F5F0E8]/80 uppercase">
              The Exchange
            </p>
            <h2 className="mb-6 font-serif text-[clamp(2rem,4.5vw,2.85rem)] font-normal leading-[1.15] text-[#F5F0E8]">
              Five Tables. One Centre.
            </h2>
            <p className="mx-auto mb-7 max-w-[32rem] font-serif text-[1.05rem] leading-relaxed text-[#F5F0E8]/92 sm:text-[1.1rem]">
              Your Table is where you begin. The Exchange is where everyone
              meets.
            </p>
            <p className="mx-auto mb-10 max-w-[36rem] font-serif text-[0.95rem] font-light leading-[1.8] text-[#A8A29A]">
              The Exchange is the shared centre where members from different
              sectors come together for cross-sector relationships, new
              perspectives, knowledge-sharing and collaboration. It is not a
              sixth professional sector.
            </p>
            <p className="mx-auto mb-10 max-w-[34rem] text-[0.62rem] font-normal tracking-[0.28em] text-[#F5F0E8]/90 uppercase sm:text-[0.65rem]">
              Your table is your professional home. Five Tables is your wider
              community.
            </p>
            <Link
              href="/founding-table-hosts"
              className="inline-flex items-center gap-2 font-serif text-[0.95rem] text-primary transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Meet Our Founding Table Hosts →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
