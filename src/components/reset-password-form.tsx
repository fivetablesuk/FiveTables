"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to reset password. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!token) {
    return (
      <p className="text-[0.8rem] font-light text-red-300">
        This reset link is missing or invalid.{" "}
        <Link href="/forgot-password" className="text-primary">
          Request a new one
        </Link>
        .
      </p>
    );
  }

  return (
    <form className="space-y-5 text-left" onSubmit={onSubmit}>
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase"
        >
          New password
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors focus:border-primary"
        />
      </div>
      <div>
        <label
          htmlFor="confirm"
          className="mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase"
        >
          Confirm password
        </label>
        <input
          id="confirm"
          type="password"
          required
          minLength={8}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors focus:border-primary"
        />
      </div>
      {error ? (
        <p className="text-[0.8rem] font-light text-red-300" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-gold w-full" disabled={pending}>
        {pending ? "Updating…" : "Update Password"}
      </button>
    </form>
  );
}
