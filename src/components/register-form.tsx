"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SECTORS } from "@/lib/sectors";

const fieldClass =
  "w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary";

const labelClass =
  "mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
      sector: String(form.get("sector") ?? "").trim(),
      profession: String(form.get("profession") ?? "").trim(),
      city: String(form.get("city") ?? "").trim(),
    };

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      router.replace("/members");
      router.refresh();
    } catch {
      setError("Unable to create account. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form className="space-y-5 text-left" onSubmit={onSubmit}>
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>
          <input id="name" name="name" required className={fieldClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="sector" className={labelClass}>
            Your Table
          </label>
          <select
            id="sector"
            name="sector"
            required
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>
              Select your sector
            </option>
            {SECTORS.map((sector) => (
              <option key={sector.value} value={sector.value}>
                {sector.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="profession" className={labelClass}>
            Profession
          </label>
          <input id="profession" name="profession" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input
            id="city"
            name="city"
            defaultValue="London"
            className={fieldClass}
          />
        </div>
        {error ? (
          <p className="text-[0.8rem] font-light text-red-300" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn-gold w-full" disabled={pending}>
          {pending ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="mt-10 text-[0.8rem] font-light leading-6 text-[#8A847A]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
