import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Our Purpose",
  description:
    "Value. Representation. Impact. — Five Tables brings together accomplished Black professionals across five leading sectors.",
};

const PILLARS = [
  {
    label: "Value",
    title: "The Calibre of Our Community.",
    body: "Bringing together accomplished professionals, senior leaders, founders and entrepreneurs across five sectors, creating value through the quality of relationships, shared expertise and access.",
  },
  {
    label: "Representation",
    title: "Making Black Professional Excellence Visible.",
    body: "Celebrating achievement and creating a visible community of accomplished Black professionals across leading professions and industries, reflecting what is possible and inspiring future ambition.",
  },
  {
    label: "Impact",
    title: "Creating Opportunity Beyond Our Membership.",
    body: "Using the collective knowledge, experience, resources and professional access within Five Tables to create opportunities and contribute positively to the wider community.",
  },
] as const;

const PRINCIPLES = [
  {
    label: "Time",
    body: "Contributing time and experience to meaningful initiatives.",
  },
  {
    label: "Access",
    body: "Creating exposure to people, environments and opportunities.",
  },
  {
    label: "Knowledge",
    body: "Sharing expertise and professional insight.",
  },
  {
    label: "Opportunity",
    body: "Supporting development, progression and wider participation.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main>
        {/* Hero — matches Lovable dining backdrop */}
        <section className="relative flex min-h-[70svh] items-center justify-center overflow-hidden px-4 pb-16 pt-[8.5rem] text-center sm:min-h-[78svh] sm:px-6 sm:pb-20 sm:pt-40 md:px-10">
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
            className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black"
            aria-hidden
          />
          <div className="relative z-10 mx-auto max-w-[44rem] fade-up">
            <p className="mb-6 text-[0.65rem] font-normal tracking-[0.42em] text-primary uppercase sm:mb-7">
              Our Purpose
            </p>
            <h1 className="mb-7 font-serif text-[clamp(2.2rem,5.5vw,3.5rem)] font-normal leading-[1.12] text-[#F5F0E8]">
              Value. Representation.
              <br />
              Impact.
            </h1>
            <div
              className="mx-auto mb-7 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent sm:mb-8"
              aria-hidden
            />
            <p className="mx-auto max-w-[38rem] text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Five Tables brings together accomplished Black professionals across
              five leading sectors, creating a community where the calibre of its
              people, the strength of its relationships and collective knowledge
              can lead to meaningful value, representation and impact.
            </p>
          </div>
        </section>

        {/* Pillars */}
        <section className="border-y border-white/[0.1] bg-black px-4 py-16 sm:px-6 sm:py-20 md:px-10">
          <div className="mx-auto grid max-w-[68rem] gap-14 md:grid-cols-3 md:gap-8 lg:gap-10">
            {PILLARS.map((pillar) => (
              <article key={pillar.label} className="text-center md:text-left">
                <p className="mb-4 text-[0.62rem] tracking-[0.32em] text-primary uppercase">
                  {pillar.label}
                </p>
                <h2 className="mb-4 font-serif text-[1.45rem] font-normal leading-snug text-[#F5F0E8] sm:text-[1.55rem]">
                  {pillar.title}
                </h2>
                <p className="text-[0.88rem] font-light leading-[1.75] text-[#A8A29A]">
                  {pillar.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Not a networking group — client-requested clarity */}
        <section className="border-b border-white/[0.1] bg-black px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[40rem] space-y-7">
            <h2 className="font-serif text-[clamp(1.55rem,4vw,2.15rem)] font-normal leading-snug text-[#F5F0E8]">
              This is not a networking group.
            </h2>
            <p className="text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Five Tables is intentionally curated around professional excellence,
              achievement and trajectory. The collective experience, expertise,
              relationships and access of our members form the foundation of its
              value.
            </p>
            <p className="font-serif text-[1.15rem] italic leading-relaxed text-[#F5F0E8] sm:text-[1.25rem]">
              Our ambition is not to build the largest professional community. It
              is to build one of the most valuable.
            </p>
            <p className="text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Relationships develop organically through shared experiences, rather
              than transactional networking, unsolicited business pitches or
              pressure to exchange contact information.
            </p>
            <p className="text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Mentoring, professional exposure, education, access to
              opportunities, community initiatives and charitable activities are
              ambitions for our future impact, not existing programmes.
            </p>
          </div>
        </section>

        {/* About our experiences — ticket / refund clarity */}
        <section className="border-b border-white/[0.1] bg-black px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[40rem]">
            <h2 className="mb-7 font-serif text-[clamp(1.55rem,4vw,2.15rem)] font-normal leading-snug text-[#F5F0E8]">
              About our experiences
            </h2>
            <div
              className="mx-auto mb-7 h-px w-12 bg-primary sm:mb-8"
              aria-hidden
            />
            <p className="text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Five Tables is run by a small group of professionals building a
              community. We don&apos;t make a profit from our events. All ticket
              proceeds go towards the cost of delivering each experience,
              including venue charges, service charges and payment processing
              fees. All bookings are non-refundable.
            </p>
          </div>
        </section>

        {/* Impact principles */}
        <section className="border-b border-white/[0.1] bg-black px-4 py-16 sm:px-6 sm:py-20 md:px-10">
          <div className="mx-auto max-w-[60rem]">
            <h2 className="mb-12 text-center font-serif text-[clamp(1.75rem,4vw,2.35rem)] font-normal text-[#F5F0E8]">
              Our Impact Principles
            </h2>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {PRINCIPLES.map((item) => (
                <article key={item.label} className="text-center">
                  <p className="mb-3 text-[0.62rem] tracking-[0.32em] text-primary uppercase">
                    {item.label}
                  </p>
                  <p className="text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Fellowship */}
        <section className="bg-black px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[38rem]">
            <p className="mb-5 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
              The Fellowship
            </p>
            <h2 className="mb-6 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal text-[#F5F0E8]">
              Faith · Purpose · Community
            </h2>
            <p className="mb-10 text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              The Fellowship is an optional faith-centred community within Five
              Tables for members wishing to connect through shared beliefs, values
              and purpose. It operates across all five professional sectors and is
              not a sixth Table. Participation is voluntary.
            </p>
            <Link href="/founding-table-hosts" className="btn-gold">
              Meet the Founding Table Hosts
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
