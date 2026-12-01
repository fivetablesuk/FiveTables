import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your Five Tables member password.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />
      <main className="flex flex-1 flex-col justify-center px-4 py-28 sm:px-6 sm:py-32 md:px-10">
        <div className="mx-auto w-full max-w-[26rem] text-center">
          <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
            Member Access
          </p>
          <h1 className="mb-4 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal leading-[1.15] text-[#F5F0E8]">
            Reset your password
          </h1>
          <p className="mb-10 text-[0.85rem] font-light leading-6 text-[#8A847A]">
            Enter your email and we will send a reset link.
          </p>
          <ForgotPasswordForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
