"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Unable to sign in.");
        return;
      }

      router.replace("/members");
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form className="space-y-5 text-left" onSubmit={onSubmit}>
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
            value={email}
            onChange={(event) => setEmail(event.target.value)}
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
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary"
            placeholder="Password"
          />
        </div>
        {error ? (
          <p className="text-[0.8rem] font-light text-red-300" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn-gold w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <Link
        href="/forgot-password"
        className="mt-6 inline-block text-[0.68rem] tracking-[0.14em] text-[#8A847A] uppercase transition-colors hover:text-primary"
      >
        Forgot your password?
      </Link>

      <p className="mt-10 text-[0.8rem] font-light leading-6 text-[#8A847A]">
        Need an account?{" "}
        <Link
          href="/register"
          className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Create account
        </Link>
        {" · "}
        <Link
          href="/apply"
          className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Register your interest
        </Link>
      </p>
    </>
  );
}
