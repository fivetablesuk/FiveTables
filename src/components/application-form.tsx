"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  APPLICATION_EXPERIENCES,
  APPLICATION_SECTORS,
  HEAR_ABOUT_OPTIONS,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_LEVEL_OTHER,
  PROFESSIONAL_LEVELS,
  SOCIAL_SETTINGS,
} from "@/lib/application-options";
import { SECTORS } from "@/lib/sectors";

type Status = "loading" | "ready" | "submitting" | "success" | "error";

type Invite = {
  name: string;
  email: string;
  phone: string;
  sector: string;
  referredBy: string | null;
  status: string;
};

function sectorLabel(value: string) {
  return SECTORS.find((sector) => sector.value === value)?.label ?? value;
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  options,
  placeholder,
  autoComplete,
  maxLength,
  defaultValue,
  onChange,
  disabled,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="application-field">
      <span className="eyebrow">
        {label}
        {required ? " *" : ""}
      </span>
      {options ? (
        <select
          name={name}
          required={required}
          defaultValue={defaultValue ?? ""}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete ?? "off"}
          maxLength={maxLength}
          defaultValue={defaultValue}
          disabled={disabled}
        />
      )}
    </label>
  );
}

export function ApplicationForm({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [invite, setInvite] = useState<Invite | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [professionalLevel, setProfessionalLevel] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(
          `/api/apply?token=${encodeURIComponent(token)}`,
        );
        const data = (await response.json()) as {
          application?: Invite;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !data.application) {
          setError(data.error || "This application link is invalid or has expired.");
          setStatus("error");
          return;
        }
        setInvite(data.application);
        setStatus(data.application.status === "submitted" ? "success" : "ready");
      } catch {
        if (!cancelled) {
          setError("Unable to open this application. Please try again.");
          setStatus("error");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const experiences = form.getAll("experiences").map(String);
    if (experiences.length === 0) {
      setError("Choose at least one experience you would enjoy.");
      return;
    }
    setStatus("submitting");
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          fullName: String(form.get("full-name") ?? "").trim(),
          email: String(form.get("email") ?? "").trim(),
          phone: String(form.get("phone") ?? "").trim(),
          nearLondon: form.get("near-london") === "yes",
          sector: String(form.get("sector") ?? "").trim(),
          jobTitle: String(form.get("job-title") ?? "").trim(),
          professionalLevel: String(form.get("professional-level") ?? "").trim(),
          professionalLevelOther: String(
            form.get("professional-level-other") ?? "",
          ).trim(),
          professionalExperience: String(
            form.get("professional-experience") ?? "",
          ).trim(),
          linkedinUrl: String(form.get("linkedin-url") ?? "").trim(),
          hearAbout: String(form.get("hear-about") ?? "").trim(),
          referredBy: String(form.get("referred-by") ?? "").trim(),
          referrerRelationship: String(
            form.get("referrer-relationship") ?? "",
          ).trim(),
          experiences,
          socialSetting: String(form.get("social-setting") ?? "").trim(),
          consentAccepted: form.get("consent") === "on",
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Unable to submit your application.");
        setStatus("ready");
        return;
      }
      setStatus("success");
    } catch {
      setError("Unable to submit your application. Please try again.");
      setStatus("ready");
    }
  }

  if (status === "loading") {
    return <p className="join-lede">Opening your application…</p>;
  }

  if (status === "error") {
    return (
      <div role="alert" className="join-confirmation">
        <p className="eyebrow">Five Tables</p>
        <h2>{error}</h2>
      </div>
    );
  }

  if (status === "success") {
    return (
      <section className="join-confirmation" role="status" aria-live="polite">
        <p className="eyebrow">Five Tables</p>
        <h2>
          Thank you for your interest in Five Tables. Your application has been
          received and will be reviewed. We will be in touch.
        </h2>
      </section>
    );
  }

  const disabled = status === "submitting";
  const invitedSector = invite?.sector ? sectorLabel(invite.sector) : "";

  return (
    <form
      className="membership-application waiting-list-form"
      onSubmit={onSubmit}
      aria-busy={disabled}
    >
      <fieldset>
        <legend>Personal Information</legend>
        <div className="application-grid">
          <Field
            label="Full Name"
            name="full-name"
            required
            autoComplete="name"
            maxLength={120}
            defaultValue={invite?.name}
            disabled={disabled}
          />
          <Field
            label="Email Address"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={255}
            defaultValue={invite?.email}
            disabled={disabled}
          />
          <Field
            label="Contact Number"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            maxLength={40}
            defaultValue={invite?.phone}
            disabled={disabled}
          />
          <fieldset className="join-choice-group application-wide">
            <legend className="eyebrow">Are you based in or near London? *</legend>
            <div className="join-radio-row">
              <label className="join-choice">
                <input
                  type="radio"
                  name="near-london"
                  value="yes"
                  required
                  disabled={disabled}
                />
                <span>Yes</span>
              </label>
              <label className="join-choice">
                <input
                  type="radio"
                  name="near-london"
                  value="no"
                  required
                  disabled={disabled}
                />
                <span>No</span>
              </label>
            </div>
          </fieldset>
        </div>
      </fieldset>

      <fieldset>
        <legend>Professional Information</legend>
        <div className="application-grid">
          <Field
            label="Professional Sector"
            name="sector"
            required
            options={APPLICATION_SECTORS}
            placeholder="Select your Table"
            defaultValue={invitedSector}
            disabled={disabled}
          />
          <Field
            label="Current Job Title"
            name="job-title"
            required
            maxLength={120}
            disabled={disabled}
          />
          <Field
            label="Professional Level"
            name="professional-level"
            required
            options={PROFESSIONAL_LEVELS}
            placeholder="Select your level"
            onChange={setProfessionalLevel}
            disabled={disabled}
          />
          {professionalLevel === PROFESSIONAL_LEVEL_OTHER ? (
            <Field
              label="Please specify"
              name="professional-level-other"
              required
              maxLength={160}
              disabled={disabled}
            />
          ) : null}
          <Field
            label="Years of Professional Experience"
            name="professional-experience"
            required
            options={PROFESSIONAL_EXPERIENCE}
            placeholder="Select experience"
            disabled={disabled}
          />
          <Field
            label="LinkedIn Profile (optional)"
            name="linkedin-url"
            type="url"
            placeholder="https://www.linkedin.com/in/…"
            maxLength={300}
            disabled={disabled}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend>Membership Information</legend>
        <div className="application-grid">
          <Field
            label="How did you hear about Five Tables?"
            name="hear-about"
            required
            options={HEAR_ABOUT_OPTIONS}
            placeholder="Select a source"
            disabled={disabled}
          />
          <Field
            label="Referrer's Name"
            name="referred-by"
            required
            maxLength={120}
            defaultValue={invite?.referredBy ?? ""}
            disabled={disabled}
          />
          <Field
            label="How do you know them? (optional)"
            name="referrer-relationship"
            maxLength={300}
            disabled={disabled}
          />
          <div
            className="application-wide join-choice-group"
            role="group"
            aria-labelledby="experiences-label"
            aria-required="true"
          >
            <p id="experiences-label" className="eyebrow">
              Which experiences would you most enjoy? *
            </p>
            <div className="join-checkbox-grid">
              {APPLICATION_EXPERIENCES.map((experience) => (
                <label key={experience} className="join-choice">
                  <input
                    type="checkbox"
                    name="experiences"
                    value={experience}
                    disabled={disabled}
                  />
                  <span>{experience}</span>
                </label>
              ))}
            </div>
          </div>
          <fieldset className="join-choice-group application-wide">
            <legend className="eyebrow">
              Which kind of social setting do you enjoy most? *
            </legend>
            <div className="join-radio-row join-radio-stack">
              {SOCIAL_SETTINGS.map((setting) => (
                <label key={setting} className="join-choice">
                  <input
                    type="radio"
                    name="social-setting"
                    value={setting}
                    required
                    disabled={disabled}
                  />
                  <span>{setting}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </fieldset>

      {error ? (
        <p className="join-form-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="application-review">
        Every application is reviewed individually, taking your professional
        experience and potential contribution to the community into account.
      </p>
      <label className="application-consent">
        <input type="checkbox" name="consent" required disabled={disabled} />
        <span>
          I understand my information will be used to review this application and
          that applying does not guarantee an invitation.
        </span>
      </label>
      <button type="submit" className="btn-gold gold-button" disabled={disabled}>
        {disabled ? "Submitting…" : "Submit Application"}
      </button>
    </form>
  );
}
