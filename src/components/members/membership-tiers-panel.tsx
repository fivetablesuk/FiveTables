"use client";

import Link from "next/link";
import { useState } from "react";
import { MEMBERSHIP_TIERS } from "@/lib/membership-tiers";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 12 4.5 4.5L19 7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m3 16 2.5-8 3.5 4L12 5l3 7 3.5-4L21 16H3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M4 18h16" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function MembershipTiersPanel({
  currentTier = "cohort",
}: {
  currentTier?: "cohort" | "table" | "vip";
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function requestTier(tierId: string, label: string) {
    if (tierId === currentTier) return;
    setBusy(tierId);
    setMessage(null);
    try {
      const response = await fetch("/api/members/membership-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: tierId }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage(data.error || "Unable to send request.");
        return;
      }
      setMessage(
        `${label} request sent. An admin will review before payment is unlocked.`,
      );
    } catch {
      setMessage("Unable to send request. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section>
      <div className="member-welcome">
        <div>
          <p className="member-label">Your membership</p>
          <h1>Membership tiers</h1>
          <p>
            Request membership when you are ready. An admin will review your
            request before payment is unlocked.
          </p>
        </div>
      </div>

      <div className="member-dates" role="region" aria-label="Your membership dates">
        <p className="member-label">Membership dates</p>
        <p>Dates awaiting confirmation</p>
      </div>

      <div className="tier-plans">
        {MEMBERSHIP_TIERS.map((tier) => {
          const isCurrent = tier.id === currentTier;
          return (
            <article
              key={tier.id}
              className={[
                "tier-plan",
                tier.featured ? "is-featured" : "",
                isCurrent ? "is-current" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span
                className={
                  tier.vip ? "member-tier member-tier-vip" : "member-tier"
                }
              >
                {tier.vip ? <CrownIcon /> : null}
                {tier.term}
              </span>
              <h2>{tier.name}</h2>
              {tier.price ? (
                <p className="tier-plan-price">
                  {tier.price}
                  {tier.priceNote ? <span>{tier.priceNote}</span> : null}
                </p>
              ) : null}
              <p className="tier-plan-welcome">{tier.summary}</p>
              <ul>
                {tier.features.map((feature) => (
                  <li key={feature}>
                    <CheckIcon />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="tier-plan-foot">
                <p className="tier-plan-billing">{tier.billingNote}</p>
                <button
                  type="button"
                  className="member-chip"
                  disabled={isCurrent || busy === tier.id}
                  onClick={() => requestTier(tier.id, tier.name)}
                >
                  {isCurrent
                    ? "Current tier"
                    : busy === tier.id
                      ? "Requesting…"
                      : tier.cta}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {message ? (
        <p className="member-sample-note" role="status">
          {message}
        </p>
      ) : null}

      <p className="member-sample-note">
        No payment is taken when you request. Annual membership begins after
        admin approval and payment.
      </p>

      <section
        className="membership-terms"
        aria-label="Membership commitment & terms"
      >
        <h2>Membership commitment & terms</h2>
        <p>
          Paid membership is a 12-month commitment, starting only after approval
          and confirmed payment. Pay annually in full, or use Klarna or Clearpay
          where available and subject to eligibility. The monthly figures shown
          are annual equivalents, not a monthly subscription.
        </p>
        <p>
          You choose whether to renew each year; there is no automatic renewal.
          Cancellation and refund requests are subject to your statutory
          consumer rights. Your rights are not waived by activating membership.
        </p>
        <Link href="/membership" className="member-text-link">
          Read the membership terms
        </Link>
      </section>
    </section>
  );
}
