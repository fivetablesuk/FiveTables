import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy information for Five Tables.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main className="px-4 py-28 sm:px-6 sm:py-32 md:px-10">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
            Privacy
          </p>
          <h1 className="mb-7 font-serif text-[clamp(2rem,5vw,3rem)] font-normal text-[#F5F0E8]">
            Your Privacy Matters.
          </h1>
          <div
            className="mx-auto mb-8 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent"
            aria-hidden
          />
          <p className="text-[0.92rem] font-light leading-[1.8] text-[#C8C2B6]">
            Five Tables treats personal information with care and discretion. A
            full privacy policy will be published here. For privacy enquiries in
            the meantime, please contact us through the waitlist or membership
            application channels.
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
