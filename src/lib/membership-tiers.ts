export type MembershipTier = {
  id: "cohort" | "table" | "vip";
  name: string;
  term: string;
  price: string;
  priceNote?: string;
  summary: string;
  billingNote: string;
  features: string[];
  cta: string;
  featured?: boolean;
  vip?: boolean;
};

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: "cohort",
    name: "Cohort Member",
    term: "Complimentary",
    price: "Complimentary",
    summary:
      "Complimentary membership for 12 months, with access to Five Tables events. Events are paid for individually.",
    billingNote:
      "Join after a full application and vetting call. Upgrade to Table membership whenever you're ready.",
    features: [
      "Full application form and vetting call",
      "Seat at your sector Table",
      "Access to Five Tables events",
      "The Exchange directory",
      "Table discussions",
    ],
    cta: "Current tier",
  },
  {
    id: "table",
    name: "Table Member",
    term: "Full membership",
    price: "",
    summary: "Full membership",
    billingNote: "Pricing coming soon. Request membership to be notified.",
    features: [
      "Everything in Cohort Member",
      "Extended access across all five Tables",
      "Priority seating at experiences",
      "Events paid individually",
    ],
    cta: "Request Membership",
    featured: true,
  },
  {
    id: "vip",
    name: "VIP Host",
    term: "Reserved for Hosts & patrons",
    price: "",
    summary: "Reserved for Hosts & patrons",
    billingNote: "Pricing coming soon. Invitation-only.",
    features: [
      "Everything in Table Member",
      "All events free — every experience included",
      "Private, closed-door meetings",
      "Gold VIP sticker on profile & guest lists",
    ],
    cta: "Request invitation",
    vip: true,
  },
];
