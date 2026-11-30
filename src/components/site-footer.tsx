import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.1] bg-black">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-3 px-4 py-12 text-center sm:gap-3.5 sm:px-6 sm:py-14 md:px-10">
        <p className="font-serif text-[0.95rem] tracking-[0.28em] text-[#F5F0E8] uppercase sm:text-[1.05rem] sm:tracking-[0.32em]">
          Five Tables
        </p>
        <p className="font-serif text-[0.9rem] font-light italic text-[#C8C2B6] sm:text-[0.95rem]">
          Five Sectors. One Community.
        </p>
        <p className="text-[0.58rem] tracking-[0.28em] text-primary uppercase sm:text-[0.62rem]">
          Value · Representation · Impact
        </p>
        <p className="mt-1 text-[0.58rem] tracking-[0.22em] text-[#8A847A] uppercase sm:text-[0.6rem]">
          London · By Invitation
        </p>
        <Link
          href="/privacy"
          className="mt-3 text-[0.58rem] tracking-[0.18em] text-[#8A847A] uppercase transition-colors hover:text-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
