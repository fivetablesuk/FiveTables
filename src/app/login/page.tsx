import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getMemberSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Member Access",
  description: "Welcome back to Five Tables — member login.",
};

async function LoginGate() {
  const session = await getMemberSession();
  if (session) redirect("/members");

  return (
    <div className="mx-auto w-full max-w-[26rem] text-center">
      <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
        Member Access
      </p>
      <h1 className="mb-10 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal leading-[1.15] text-[#F5F0E8]">
        Welcome Back to Five Tables.
      </h1>
      <LoginForm />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main className="flex flex-1 flex-col justify-center px-4 py-28 sm:px-6 sm:py-32 md:px-10">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-[26rem] text-center">
              <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
                Member Access
              </p>
              <h1 className="mb-10 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal leading-[1.15] text-[#F5F0E8]">
                Welcome Back to Five Tables.
              </h1>
            </div>
          }
        >
          <LoginGate />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
