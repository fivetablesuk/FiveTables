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
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main className="px-4 pb-20 pt-[8.5rem] sm:px-6 sm:pb-24 sm:pt-40 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-6 text-[0.65rem] font-normal tracking-[0.42em] text-primary uppercase sm:mb-7">
            Register Your Interest
          </p>
          <h1 className="mb-6 font-serif text-[clamp(2.1rem,5.5vw,3.25rem)] font-normal leading-[1.12] text-[#F5F0E8]">
            Register Your Interest
          </h1>
          <div
            className="mx-auto mb-6 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent"
            aria-hidden
          />
          <p className="mx-auto mb-10 max-w-[34rem] text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6] sm:mb-12">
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
