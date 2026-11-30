import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "A Seat Is Curated, Not Simply Purchased. — Annual membership £295 / year.",
};

const CRITERIA = [
  {
    title: "Achievement",
    body: "Demonstrated professional or entrepreneurial accomplishment.",
  },
  {
    title: "Trajectory",
    body: "Professional progression, leadership development and future potential.",
  },
  {
    title: "Contribution",
    body: "The ability and willingness to positively contribute to the community.",
  },
  {
    title: "Character",
    body: "Integrity, discretion, mutual respect and alignment with the community’s values.",
  },
] as const;

const BENEFITS = [
  "Access to the private Five Tables community",
  "Invitations to curated experiences",
  "Cross-sector and sector-specific gatherings",
  "Private members’ event calendar",
  "Ability to purchase event tickets",
  "Member-only galleries where authorised",
  "Relationships across five professional sectors",
] as const;

const STEPS = [
  {
    numeral: "01",
    title: "Apply",
    body: "Submit an application.",
  },
  {
    numeral: "02",
    title: "Review",
    body: "Applications are assessed against the community’s membership standards.",
  },
  {
    numeral: "03",
    title: "Welcome",
    body: "Approved applicants receive an invitation to activate membership.",
  },
] as const;

export default function MembershipPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main>
        <section className="px-4 pb-16 pt-[8.5rem] text-center sm:px-6 sm:pb-20 sm:pt-40 md:px-10">
          <div className="mx-auto max-w-[44rem]">
            <p className="mb-6 text-[0.65rem] font-normal tracking-[0.42em] text-primary uppercase sm:mb-7">
              Membership
            </p>
            <h1 className="mb-7 font-serif text-[clamp(2.1rem,5.5vw,3.35rem)] font-normal leading-[1.12] text-[#F5F0E8]">
              A Seat Is Curated, Not Simply Purchased.
            </h1>
            <div
              className="mx-auto mb-7 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent"
              aria-hidden
            />
            <p className="mx-auto max-w-[36rem] text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
              Membership at Five Tables is intentionally curated to bring together
              individuals whose professional achievement, trajectory, contribution
              and character reflect the standards of the community we are building.
            </p>
          </div>
        </section>

        <section className="px-4 pb-16 text-center sm:px-6 sm:pb-20 md:px-10">
          <p className="mb-12 text-[0.62rem] tracking-[0.32em] text-primary uppercase">
            Application · Invitation · Referral
          </p>
          <div className="mx-auto grid max-w-[60rem] gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {CRITERIA.map((item) => (
              <article key={item.title} className="text-center">
                <h2 className="mb-3 font-serif text-[1.35rem] font-normal text-[#F5F0E8]">
                  {item.title}
                </h2>
                <p className="text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-white/[0.1] px-4 py-16 sm:px-6 sm:py-20 md:px-10">
          <div className="mx-auto max-w-[36rem] text-center">
            <p className="mb-4 text-[0.62rem] tracking-[0.32em] text-primary uppercase">
              Annual Membership
            </p>
            <p className="mb-6 font-serif text-[clamp(2.5rem,6vw,3.5rem)] font-normal text-[#F5F0E8]">
              £295{" "}
              <span className="text-[1rem] tracking-[0.12em] text-primary uppercase">
                / year
              </span>
            </p>
            <p className="mb-10 text-[0.92rem] font-light leading-[1.75] text-[#C8C2B6]">
              Annual membership provides access to the private Five Tables
              community, curated experiences programme and membership platform.
            </p>
            <ul className="mx-auto mb-8 max-w-[28rem] space-y-3 text-left">
              {BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 text-[0.88rem] font-light leading-[1.6] text-[#C8C2B6]"
                >
                  <span className="mt-2 h-px w-3 shrink-0 bg-primary" aria-hidden />
                  {benefit}
                </li>
              ))}
            </ul>
            <p className="text-[0.8rem] font-light leading-[1.7] text-[#8A847A]">
              Individual experience tickets are purchased separately and are not
              included in the annual membership fee.
            </p>
          </div>
        </section>

        <section className="px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-24">
          <h2 className="mb-12 font-serif text-[clamp(1.75rem,4vw,2.35rem)] font-normal text-[#F5F0E8]">
            How Membership Works
          </h2>
          <div className="mx-auto grid max-w-[52rem] gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
              <article key={step.numeral} className="text-center">
                <p className="mb-4 font-serif text-[1.75rem] font-light text-primary">
                  {step.numeral}
                </p>
                <h3 className="mb-3 font-serif text-[1.35rem] text-[#F5F0E8]">
                  {step.title}
                </h3>
                <p className="text-[0.88rem] font-light leading-[1.7] text-[#A8A29A]">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-12 max-w-[30rem] text-[0.85rem] font-light leading-[1.7] text-[#8A847A]">
            Membership is never activated automatically following application.
          </p>
          <div className="mt-12">
            <Link href="/#early-access" className="btn-gold">
              Apply for Membership
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
