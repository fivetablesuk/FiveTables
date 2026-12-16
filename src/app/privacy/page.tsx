import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Five Tables collects, uses and protects your personal information.",
};

type PrivacySection = {
  title: string;
  intro?: string;
  paragraphs?: string[];
  bullets?: string[];
  after?: string[];
};

const SECTIONS: PrivacySection[] = [
  {
    title: "Who we are",
    paragraphs: [
      "Five Tables is a community initiative of Dr Juliet Medical Limited, a company registered in England and Wales (company number 13629998), whose registered office is at Monomark House, 27 Old Gloucester Street, London, WC1N 3AX.",
      "Dr Juliet Medical Limited is the data controller for personal information collected through this website and the Members’ Area.",
      "For privacy enquiries, email info@fivetables.co.uk.",
    ],
  },
  {
    title: "What we collect",
    intro: "Depending on how you use Five Tables, we may collect:",
    bullets: [
      "Waiting list — name, email, contact number, professional sector, and referrer name.",
      "Membership application — name, email, contact number, location, sector, job title, seniority, LinkedIn profile, and referral information.",
      "Members’ Area — account details such as email, password, name, professional sector, job title, city, membership tier, and event attendance.",
      "Events — photographs and videos taken at experiences, where authorised.",
      "Payments — payments are processed by our payment providers. We do not store your card details.",
      "Website visits — the pages you visit, where you came from, your country, browser, operating system and device type, how long you stay, how fast pages load, any errors, and the buttons and links you click.",
    ],
  },
  {
    title: "Why we use it",
    intro: "We use this information to:",
    bullets: [
      "review expressions of interest and invite people into the community",
      "provide membership services and operate the Members’ Area",
      "contact you about applications, membership and events",
      "share authorised event photographs and videos with members",
      "understand how the website is used so we can improve it",
      "meet legal and accounting obligations",
    ],
    after: [
      "For website visits, we may record pages viewed, time on page, errors, and clicks for every visitor (unless Global Privacy Control is active). We count basic visit statistics without using cookies to identify you.",
      "Our hosting provider may set one strictly necessary cookie so you see a consistent version of the site. That cookie expires after 7 days.",
      "If you sign in to the Members’ Area with Google, Google shares your name and email with us. We use browser storage to keep you signed in.",
    ],
  },
  {
    title: "How long we keep it",
    bullets: [
      "Waiting list entries — up to 12 months.",
      "Membership records — for the duration of membership plus 2 years.",
      "Financial records — 6 years.",
      "Event photographs and videos — for as long as the Members’ Area runs.",
      "Website visit data — detailed records for 90 days; summaries for up to a year.",
    ],
  },
  {
    title: "Your rights",
    intro: "Under UK data protection law, you have the right to:",
    bullets: [
      "see the information we hold about you",
      "have it corrected",
      "have it deleted",
      "restrict how we use it, or object to how we use it",
      "receive a copy of it in a portable format",
      "withdraw your consent, where we rely on consent",
    ],
    after: [
      "To exercise these rights, email info@fivetables.co.uk. We aim to respond within one month.",
      "You can also contact the Information Commissioner’s Office at ico.org.uk.",
    ],
  },
  {
    title: "Changes",
    paragraphs: [
      "We may update this notice from time to time. The latest version will always be on this page.",
    ],
  },
];

function withLinks(text: string): ReactNode {
  const parts = text.split(/(info@fivetables\.co\.uk|ico\.org\.uk)/g);
  return parts.map((part) => {
    if (part === "info@fivetables.co.uk") {
      return (
        <a
          key={part}
          href="mailto:info@fivetables.co.uk"
          className="text-foreground underline decoration-primary/50 underline-offset-4 transition-colors hover:text-primary"
        >
          {part}
        </a>
      );
    }
    if (part === "ico.org.uk") {
      return (
        <a
          key={part}
          href="https://ico.org.uk"
          target="_blank"
          rel="noreferrer"
          className="text-foreground underline decoration-primary/50 underline-offset-4 transition-colors hover:text-primary"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="px-4 pb-20 pt-[8.5rem] sm:px-6 sm:pb-24 sm:pt-40 md:px-10">
        <article className="mx-auto max-w-[40rem]">
          <header className="mb-12 text-center sm:mb-14">
            <p className="eyebrow mb-5">Last updated: 16 December 2026</p>
            <h1 className="font-serif text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.12] text-foreground">
              Privacy Notice
            </h1>
            <div
              className="mx-auto mt-7 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent"
              aria-hidden
            />
          </header>

          <div className="space-y-12 sm:space-y-14">
            {SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="mb-4 font-serif text-[1.35rem] font-normal leading-snug text-foreground sm:text-[1.5rem]">
                  {section.title}
                </h2>
                {section.intro ? (
                  <p className="mb-4 text-[0.92rem] font-light leading-[1.8] text-muted-foreground">
                    {section.intro}
                  </p>
                ) : null}
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mb-4 text-[0.92rem] font-light leading-[1.8] text-muted-foreground last:mb-0"
                  >
                    {withLinks(paragraph)}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="list-disc space-y-2.5 pl-5 text-[0.92rem] font-light leading-[1.75] text-muted-foreground marker:text-primary">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
                {section.after?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-4 text-[0.92rem] font-light leading-[1.8] text-muted-foreground"
                  >
                    {withLinks(paragraph)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
