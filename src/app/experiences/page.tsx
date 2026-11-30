import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Experiences",
  description:
    "A Year of Experiences. — curated social, sporting, cultural and lifestyle experiences for Five Tables members.",
};

const CATEGORIES = [
  {
    numeral: "01",
    title: "Sport & Leisure",
    items: [
      {
        name: "Golf",
        body: "Social and competitive golf experiences.",
      },
      {
        name: "Polo",
        body: "Polo days and sporting hospitality.",
      },
      {
        name: "Padel & Football",
        body: "Social and competitive sporting activities.",
      },
      {
        name: "Clay Pigeon Shooting",
        body: "Curated outdoor shooting experiences.",
      },
      {
        name: "Airsoft",
        body: "Private group activities combining teamwork, strategy and friendly competition.",
      },
    ],
  },
  {
    numeral: "02",
    title: "Motorsport & Racing",
    items: [
      {
        name: "F1 & Motorsport Experiences",
        body: "Motorsport hospitality, racing simulators and track experiences.",
      },
      {
        name: "Race Days",
        body: "Premium race-day experiences and hospitality.",
      },
    ],
  },
  {
    numeral: "03",
    title: "Private Entertainment & Hospitality",
    items: [
      {
        name: "Private Box Experiences",
        body: "Premium hospitality for boxing, football, comedy, concerts and major live events.",
      },
      {
        name: "Pool & Snooker",
        body: "Private social and competitive pool and snooker experiences.",
      },
      {
        name: "Casino & Poker Evenings",
        body: "Private entertainment combining social interaction and friendly competition.",
      },
    ],
  },
  {
    numeral: "04",
    title: "Dining & Culture",
    items: [
      {
        name: "Fine Dining Experiences",
        body: "Curated dining experiences, chef’s tables and tasting menus.",
      },
      {
        name: "Theatre & Cultural Events",
        body: "Theatre, exhibitions and other cultural experiences.",
      },
    ],
  },
] as const;

export default function ExperiencesPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main>
        <section className="px-4 pb-14 pt-[8.5rem] text-center sm:px-6 sm:pb-16 sm:pt-40 md:px-10">
          <div className="mx-auto max-w-[44rem]">
            <p className="mb-6 text-[0.65rem] font-normal tracking-[0.42em] text-primary uppercase sm:mb-7">
              Experiences
            </p>
            <h1 className="mb-7 font-serif text-[clamp(2.2rem,5.5vw,3.5rem)] font-normal leading-[1.12] text-[#F5F0E8]">
              A Year of Experiences.
            </h1>
            <div
              className="mx-auto mb-7 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent"
              aria-hidden
            />
            <p className="mx-auto max-w-[38rem] text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Five Tables offers a curated programme of social, sporting, cultural
              and lifestyle experiences, creating opportunities for members to
              enjoy shared interests, discover new experiences and develop lasting
              relationships.
            </p>
          </div>
        </section>

        <section className="px-4 pb-8 text-center sm:px-6 md:px-10">
          <p className="mb-14 text-[0.62rem] tracking-[0.32em] text-primary uppercase sm:mb-16">
            32 Planned Annual Experiences
          </p>

          <div className="mx-auto max-w-[44rem] space-y-16 sm:space-y-20">
            {CATEGORIES.map((category) => (
              <div key={category.numeral}>
                <div className="mb-8 flex flex-col items-center gap-3 sm:mb-10">
                  <span className="font-serif text-[1.75rem] font-light text-primary">
                    {category.numeral}
                  </span>
                  <h2 className="font-serif text-[clamp(1.5rem,3vw,2rem)] font-normal text-[#F5F0E8]">
                    {category.title}
                  </h2>
                </div>
                <div className="space-y-8 border-t border-white/[0.08]">
                  {category.items.map((item) => (
                    <article
                      key={item.name}
                      className="border-b border-white/[0.08] py-7 text-center"
                    >
                      <h3 className="mb-2 font-serif text-[1.2rem] font-normal text-[#F5F0E8] sm:text-[1.3rem]">
                        {item.name}
                      </h3>
                      <p className="mx-auto max-w-[30rem] text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                        {item.body}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-white/[0.1] px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[40rem]">
            <h2 className="mb-6 font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-normal text-[#F5F0E8]">
              One Community. Experienced in Different Ways.
            </h2>
            <p className="mb-12 text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Some experiences bring the wider Five Tables community together.
              Others create opportunities for members to spend time together within
              their individual professional Tables.
            </p>
            <div className="grid gap-10 sm:grid-cols-2 sm:gap-8">
              <article>
                <p className="mb-3 text-[0.62rem] tracking-[0.28em] text-primary uppercase">
                  Cross-Sector Experiences
                </p>
                <p className="text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                  Gatherings bringing members from all five sectors together.
                </p>
              </article>
              <article>
                <p className="mb-3 text-[0.62rem] tracking-[0.28em] text-primary uppercase">
                  Table Experiences
                </p>
                <p className="text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                  Smaller gatherings organised within individual professional
                  sectors.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[36rem]">
            <h2 className="mb-6 font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-normal text-[#F5F0E8]">
              The Full Experience Is Reserved for Members.
            </h2>
            <p className="mb-10 text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Members receive access to the private Five Tables programme of
              experiences, including event invitations, booking information and
              details through the member portal.
            </p>
            <Link href="/membership" className="btn-outline-gold">
              Explore Membership
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
