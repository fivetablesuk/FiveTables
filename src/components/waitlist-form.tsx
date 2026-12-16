"use client";

import { FormEvent, useState } from "react";
import { SECTORS } from "@/lib/sectors";

type Status = "idle" | "submitting" | "success" | "error";

type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "sector" | "referredBy" | "form", string>
>;

export function WaitlistForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});

    const form = event.currentTarget;
    const data = {
      name: String(new FormData(form).get("name") ?? "").trim(),
      email: String(new FormData(form).get("email") ?? "").trim(),
      phone: String(new FormData(form).get("phone") ?? "").trim(),
      sector: String(new FormData(form).get("sector") ?? "").trim(),
      referredBy: String(new FormData(form).get("referredBy") ?? "").trim(),
    };

    const nextErrors: FieldErrors = {};
    if (!data.name) nextErrors.name = "Full name is required.";
    if (!data.email) nextErrors.email = "Email is required.";
    if (!data.phone) nextErrors.phone = "Contact number is required.";
    if (!data.sector) nextErrors.sector = "Professional sector is required.";
    if (!data.referredBy) nextErrors.referredBy = "Referral is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("error");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: FieldErrors;
      };

      if (!response.ok) {
        setErrors(
          payload.errors ?? { form: payload.message ?? "Unable to submit." },
        );
        setStatus("error");
        return;
      }

      form.reset();
      setStatus("success");
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fade-up border border-border px-5 py-10 text-center sm:px-8 sm:py-14"
      >
        <p className="eyebrow mb-4 sm:mb-5">Request received</p>
        <h3 className="mb-3 text-2xl text-foreground sm:mb-4 sm:text-3xl md:text-4xl">
          Thank you for your interest in Five Tables.
        </h3>
        <p className="mx-auto max-w-md text-sm leading-7 text-muted-foreground">
          Your early access request has been received. We will be in touch if a
          place becomes available.
        </p>
      </div>
    );
  }

  const disabled = status === "submitting";

  return (
    <form
      onSubmit={onSubmit}
      className="waitlist-form fade-up text-left"
      aria-busy={disabled}
    >
      <label className="block min-w-0">
        <span className="eyebrow">Full name</span>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          disabled={disabled}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name ? (
          <p id="name-error" className="mt-2 text-xs text-primary">
            {errors.name}
          </p>
        ) : null}
      </label>

      <label className="block min-w-0">
        <span className="eyebrow">Email</span>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={255}
          disabled={disabled}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email ? (
          <p id="email-error" className="mt-2 text-xs text-primary">
            {errors.email}
          </p>
        ) : null}
      </label>

      <label className="block min-w-0">
        <span className="eyebrow">Contact number</span>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={40}
          disabled={disabled}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : undefined}
        />
        {errors.phone ? (
          <p id="phone-error" className="mt-2 text-xs text-primary">
            {errors.phone}
          </p>
        ) : null}
      </label>

      <label className="block min-w-0">
        <span className="eyebrow">Professional sector</span>
        <select
          id="sector"
          name="sector"
          required
          disabled={disabled}
          defaultValue=""
          aria-invalid={Boolean(errors.sector)}
          aria-describedby={errors.sector ? "sector-error" : undefined}
        >
          <option value="" disabled>
            Select your Table
          </option>
          {SECTORS.map((sector) => (
            <option key={sector.value} value={sector.value}>
              {sector.label}
            </option>
          ))}
        </select>
        {errors.sector ? (
          <p id="sector-error" className="mt-2 text-xs text-primary">
            {errors.sector}
          </p>
        ) : null}
      </label>

      <label className="waitlist-span-2 block min-w-0">
        <span className="eyebrow">Who referred you?</span>
        <input
          id="referredBy"
          name="referredBy"
          type="text"
          autoComplete="off"
          required
          maxLength={120}
          disabled={disabled}
          aria-invalid={Boolean(errors.referredBy)}
          aria-describedby={
            errors.referredBy ? "referredBy-error" : undefined
          }
        />
        {errors.referredBy ? (
          <p id="referredBy-error" className="mt-2 text-xs text-primary">
            {errors.referredBy}
          </p>
        ) : null}
      </label>

      {errors.form ? (
        <p role="alert" className="text-center text-sm text-primary">
          {errors.form}
        </p>
      ) : null}

      <div className="waitlist-actions">
        <button
          type="submit"
          disabled={disabled}
          className="btn-gold submit-waitlist"
        >
          {disabled ? "Submitting…" : "Join the Waiting List"}
        </button>
      </div>
    </form>
  );
}
