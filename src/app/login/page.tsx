import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Member Access",
  description: "Welcome back to Five Tables — member login.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-black text-foreground">
      <SiteHeader />

      <main className="flex flex-1 flex-col justify-center px-4 py-28 sm:px-6 sm:py-32 md:px-10">
        <div className="mx-auto w-full max-w-[26rem] text-center">
          <p className="mb-6 text-[0.65rem] tracking-[0.42em] text-primary uppercase">
            Member Access
          </p>
          <h1 className="mb-10 font-serif text-[clamp(1.85rem,4vw,2.5rem)] font-normal leading-[1.15] text-[#F5F0E8]">
            Welcome Back to Five Tables.
          </h1>

          <form className="space-y-5 text-left" action="#" method="post">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary"
                placeholder="Email Address"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary"
                placeholder="Password"
              />
            </div>
            <button type="submit" className="btn-gold w-full">
              Sign In
            </button>
          </form>

          <button
            type="button"
            className="mt-6 text-[0.68rem] tracking-[0.14em] text-[#8A847A] uppercase transition-colors hover:text-primary"
          >
            Forgot your password?
          </button>

          <p className="mt-10 text-[0.8rem] font-light leading-6 text-[#8A847A]">
            Not a member yet?{" "}
            <Link
              href="/membership"
              className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Explore Membership
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
