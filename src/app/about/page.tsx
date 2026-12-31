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
    title: "The Calibre of Our Members Club.",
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
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteHeader />

      <main>
        <section className="page-hero">
          <Image
            src="/images/hero-dining.jpg"
            alt="An intimate candlelit dining table"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="hero-overlay" aria-hidden />
          <div className="page-hero-content">
            <p className="eyebrow">Our Purpose</p>
            <h1 className="page-title">Value. Representation. Impact.</h1>
            <p className="hero-description">
              Five Tables brings together accomplished Black professionals across
              five leading sectors, creating a community where the calibre of its
              people, the strength of its relationships and collective knowledge
              can lead to meaningful value, representation and impact.
            </p>
          </div>
        </section>

        <section className="mx-auto mt-16 grid max-w-6xl gap-px border-y border-border bg-border px-0 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article key={pillar.label} className="bg-background p-8 md:p-10">
              <p className="eyebrow">{pillar.label}</p>
              <h2 className="mt-4 font-serif text-3xl leading-tight font-light">
                {pillar.title}
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {pillar.body}
              </p>
            </article>
          ))}
        </section>

        <section className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="mb-7 font-serif text-base italic leading-relaxed text-foreground sm:text-lg">
            Connection without pressure, not a networking event.
          </p>
          <div className="space-y-6">
            <p className="leading-8 text-muted-foreground">
              Five Tables is intentionally curated around professional excellence,
              achievement and trajectory. The collective experience, expertise,
              relationships and access of our members form the foundation of its
              value.
            </p>
            <p className="font-serif text-lg italic leading-8 text-foreground sm:text-xl">
              Our ambition is not to build the largest professional community. It
              is to build one of the most valuable.
            </p>
            <p className="leading-8 text-muted-foreground">
              Relationships develop organically through shared experiences,
              rather than transactional networking, forced introductions,
              unsolicited business pitches or pressure to exchange contact
              information.
            </p>
            <p className="leading-8 text-muted-foreground">
              Looking ahead, we hope to give back through mentoring, education
              and charitable work. These are future ambitions, not current
              programmes.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-6 py-16 text-center">
          <h2 className="section-title">About Our Experiences</h2>
          <p className="leading-8 text-muted-foreground">
            Five Tables is run by a small group of professionals building a
            community. We don&apos;t make a profit from our events. All ticket
            proceeds go towards the cost of delivering each experience, including
            venue charges, service charges and payment processing fees. All
            bookings are non-refundable.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16 text-center">
          <h2 className="section-title">Our Impact Principles</h2>
          <div className="grid gap-px border border-border bg-border text-left sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => (
              <div key={item.label} className="bg-background p-8">
                <p className="eyebrow">{item.label}</p>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="eyebrow">The Fellowship</p>
          <h2 className="section-title">Faith · Purpose · Community</h2>
          <p className="leading-8 text-muted-foreground">
            The Fellowship is an optional faith-centred community within Five
            Tables for members wishing to connect through shared beliefs, values
            and purpose. It operates across all five professional sectors and is
            not a sixth Table. Participation is voluntary.
          </p>
        </section>

        <section className="join-band">
          <Link href="/founding-table-hosts" className="experience-link">
            Meet the Founding Table Hosts
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
