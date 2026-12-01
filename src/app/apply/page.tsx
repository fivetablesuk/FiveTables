import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WaitlistForm } from "@/components/waitlist-form";

export const metadata: Metadata = {
  title: "Register Your Interest",
  description:
    "Register your interest in Five Tables — membership is being prepared.",
};

export default function ApplyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="px-6 pb-24 pt-[8.5rem] sm:pb-28 sm:pt-40">
        <div className="page-hero-content mx-auto text-center">
          <p className="eyebrow">Register Your Interest</p>
          <h1 className="page-title" style={{ fontSize: "clamp(2.1rem, 5vw, 3.25rem)" }}>
            Register Your Interest
          </h1>
          <p className="hero-description !mb-10 sm:!mb-12">
            Membership is being prepared. Register your interest below — this does
            not involve payment and does not guarantee a place.
          </p>
          <WaitlistForm />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
