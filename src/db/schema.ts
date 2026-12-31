import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const waitlistEntries = pgTable(
  "waitlist_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    sector: text("sector").notNull(),
    referredBy: text("referred_by"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("waitlist_entries_email_idx").on(table.email)],
);

export const members = pgTable(
  "members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    profession: text("profession"),
    city: text("city"),
    phone: text("phone"),
    bio: text("bio"),
    avatarUrl: text("avatar_url"),
    profileComplete: boolean("profile_complete").notNull().default(false),
    role: text("role").notNull().default("member"),
    status: text("status").notNull().default("pending"),
    sector: text("sector"),
    tableRoman: text("table_roman").notNull().default("V"),
    tableName: text("table_name").notNull().default("Business & Leadership"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
  },
  (table) => [uniqueIndex("members_email_idx").on(table.email)],
);

export const discussions = pgTable("discussions", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorId: uuid("author_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  tableRoman: text("table_roman").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  repliesCount: integer("replies_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const discussionReplies = pgTable("discussion_replies", {
  id: uuid("id").defaultRandom().primaryKey(),
  discussionId: uuid("discussion_id")
    .notNull()
    .references(() => discussions.id, { onDelete: "cascade" }),
  authorId: uuid("author_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  tableRoman: text("table_roman").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const savedExperiences = pgTable(
  "saved_experiences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    experienceSlug: text("experience_slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("saved_experiences_member_slug_idx").on(
      table.memberId,
      table.experienceSlug,
    ),
  ],
);

export const membershipRequests = pgTable("membership_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  tier: text("tier").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const experiences = pgTable(
  "experiences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    monthLabel: text("month_label").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    description: text("description").notNull().default(""),
    image: text("image").notNull().default("/images/experiences/placeholder.jpg"),
    heroImage: text("hero_image"),
    detailsJson: text("details_json").notNull().default("[]"),
    ctaHref: text("cta_href"),
    ctaLabel: text("cta_label"),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("experiences_slug_idx").on(table.slug)],
);

export const pastSeatings = pgTable("past_seatings", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  dateLabel: text("date_label").notNull(),
  dateIso: text("date_iso").notNull(),
  tablesLabel: text("tables_label").notNull(),
  venue: text("venue").notNull(),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const pastSeatingMedia = pgTable("past_seating_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  seatingId: uuid("seating_id")
    .notNull()
    .references(() => pastSeatings.id, { onDelete: "cascade" }),
  type: text("type").notNull().default("photo"),
  url: text("url").notNull(),
  caption: text("caption").notNull().default(""),
  /** Comma-separated labels for gallery filtering (e.g. dinner, lounge). */
  tags: text("tags").notNull().default(""),
  pinned: boolean("pinned").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const cohortApplications = pgTable(
  "cohort_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    waitlistId: uuid("waitlist_id")
      .notNull()
      .references(() => waitlistEntries.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    tokenHash: text("token_hash").notNull(),
    tokenExpiresAt: timestamp("token_expires_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("invited"),
    name: text("name").notNull(),
    phone: text("phone").notNull().default(""),
    sector: text("sector").notNull().default(""),
    referredBy: text("referred_by"),
    profession: text("profession"),
    organisation: text("organisation"),
    city: text("city"),
    linkedin: text("linkedin"),
    achievement: text("achievement"),
    trajectory: text("trajectory"),
    contribution: text("contribution"),
    characterStatement: text("character_statement"),
    callAvailability: text("call_availability"),
    nearLondon: boolean("near_london"),
    jobTitle: text("job_title"),
    professionalLevel: text("professional_level"),
    professionalLevelOther: text("professional_level_other"),
    professionalExperience: text("professional_experience"),
    hearAbout: text("hear_about"),
    referrerRelationship: text("referrer_relationship"),
    experiences: text("experiences"),
    socialSetting: text("social_setting"),
    consentAccepted: boolean("consent_accepted"),
    invitedAt: timestamp("invited_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("cohort_applications_waitlist_idx").on(table.waitlistId),
    uniqueIndex("cohort_applications_token_idx").on(table.tokenHash),
  ],
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("password_reset_tokens_hash_idx").on(table.tokenHash)],
);

export type WaitlistEntry = typeof waitlistEntries.$inferSelect;
export type NewWaitlistEntry = typeof waitlistEntries.$inferInsert;
export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type Discussion = typeof discussions.$inferSelect;
export type SavedExperience = typeof savedExperiences.$inferSelect;
export type CohortApplication = typeof cohortApplications.$inferSelect;
