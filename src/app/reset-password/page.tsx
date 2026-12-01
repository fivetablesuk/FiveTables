import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Choose a new Five Tables member password.",
};

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return <ResetPasswordForm token={params.token ?? ""} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />
      <main className="flex flex-1 flex-col justify-center px-4 py-28 sm:px-6 sm:py-32 md:px-10">
        <div className="mx-auto w-full max-w-[26rem] text-center">
          <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
            Member Access
          </p>
          <h1 className="mb-10 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal leading-[1.15] text-[#F5F0E8]">
            Choose a new password
          </h1>
          <Suspense fallback={null}>
            <ResetPasswordContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
