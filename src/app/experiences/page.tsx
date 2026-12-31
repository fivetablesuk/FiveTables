import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { EXPERIENCES } from "@/lib/experiences";

export const metadata: Metadata = {
  title: "Experiences Calendar",
  description:
    "A Year of Exceptional Experiences — curated calendar bringing members together through unforgettable experiences.",
};

export default function ExperiencesPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteHeader />

      <main>
        <section className="page-hero">
          <Image
            src="/images/poolhouse.jpg"
            alt="Pool tables at Poolhouse"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="hero-overlay" aria-hidden />
          <div className="page-hero-content">
            <p className="eyebrow">Experiences Calendar</p>
            <h1 className="page-title">A Year of Exceptional Experiences</h1>
            <p className="hero-description">
              From refined tastings and competitive pursuits to outdoor
              adventures, our curated calendar brings members together through
              unforgettable experiences.
            </p>
          </div>
        </section>

        <section className="experiences-grid">
          {EXPERIENCES.map((experience) => (
            <article key={experience.slug}>
              <Link href={`/experiences/${experience.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="experience-photo"
                  loading="lazy"
                />
              </Link>
              <p className="eyebrow experience-date">{experience.monthLabel}</p>
              <h2 className="experience-title">
                <Link href={`/experiences/${experience.slug}`}>
                  {experience.title}
                </Link>
              </h2>
              <p className="experience-description">{experience.summary}</p>
              <Link
                href={`/experiences/${experience.slug}`}
                className="experience-link"
              >
                View Experience
              </Link>
            </article>
          ))}
        </section>

        <section className="page-hero">
          <Image
            src="/images/hero-dining.jpg"
            alt="An intimate candlelit dining table"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="hero-overlay" aria-hidden />
          <div className="page-hero-content">
            <p className="eyebrow">An Invitation to Belong</p>
            <h2 className="page-title">
              More Than Events.
              <br />
              A Remarkable Members Club.
            </h2>
            <p className="hero-description">
              Discover a private members club built around exceptional people,
              meaningful connections and unforgettable experiences.
            </p>
            <Link href="/#early-access" className="btn-outline-gold">
              Register Your Interest
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
