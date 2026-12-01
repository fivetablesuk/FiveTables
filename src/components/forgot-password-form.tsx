"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };
      if (!response.ok) {
        setError(data.error || "Unable to send reset email.");
        return;
      }
      setMessage(
        data.message ||
          "If an account exists for that email, a reset link has been sent.",
      );
    } catch {
      setError("Unable to send reset email. Please try again.");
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
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary"
            placeholder="Email Address"
          />
        </div>
        {error ? (
          <p className="text-[0.8rem] font-light text-red-300" role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="text-[0.8rem] font-light text-primary" role="status">
            {message}
          </p>
        ) : null}
        <button type="submit" className="btn-gold w-full" disabled={pending}>
          {pending ? "Sending…" : "Send Reset Link"}
        </button>
      </form>

      <p className="mt-10 text-[0.8rem] font-light leading-6 text-[#8A847A]">
        <Link
          href="/login"
          className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </>
  );
}
