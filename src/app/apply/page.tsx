import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ApplicationForm } from "@/components/application-form";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Apply",
  description:
    "Apply to Five Tables and share your professional background, experience and interests.",
};

async function ApplyBody({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <>
      <section className="application-intro join-intro">
        <p className="eyebrow">Inaugural Cohort Intake · London · By Invitation</p>
        <h1>The Five Tables Application</h1>
        <div className="application-rule" />
        <p className="join-lede">
          {token
            ? "An intimate members club for established professionals across five sectors."
            : "Applications are by invitation."}
        </p>
        {!token ? (
          <p className="join-lede">
            <Link href="/#early-access" className="btn-gold">
              Join the Waiting List
            </Link>
          </p>
        ) : null}
      </section>
      {token ? <ApplicationForm token={token} /> : null}
    </>
  );
}

export default function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <main className="apply-page">
      <SiteHeader />
      <Suspense
        fallback={
          <section className="application-intro join-intro">
            <p className="join-lede">Opening your application…</p>
          </section>
        }
      >
        <ApplyBody searchParams={searchParams} />
      </Suspense>
      <footer className="application-footer">
        <p className="site-wordmark">Five Tables</p>
        <p className="application-footer-tagline">Five Sectors. One Members Club.</p>
        <div className="application-rule" />
        <p className="eyebrow">Value · Representation · Impact</p>
        <p className="application-location">London · By Invitation</p>
      </footer>
    </main>
  );
}
