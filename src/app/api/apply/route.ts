import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { cohortApplications } from "@/db/schema";
import {
  APPLICATION_EXPERIENCES,
  APPLICATION_SECTORS,
  HEAR_ABOUT_OPTIONS,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_LEVEL_OTHER,
  PROFESSIONAL_LEVELS,
  SOCIAL_SETTINGS,
} from "@/lib/application-options";
import {
  getApplicationByToken,
  isApplicationTokenValid,
} from "@/lib/cohort-applications";
import { sendApplicationReceivedAdminEmail } from "@/lib/member-emails";

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a valid LinkedIn URL, including https://");

const applySchema = z
  .object({
    token: z.string().trim().min(16),
    fullName: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(255),
    phone: z.string().trim().min(1).max(40),
    nearLondon: z.boolean(),
    sector: z.enum(APPLICATION_SECTORS),
    jobTitle: z.string().trim().min(1).max(120),
    professionalLevel: z.enum(PROFESSIONAL_LEVELS),
    professionalLevelOther: z.string().trim().max(160).optional().or(z.literal("")),
    professionalExperience: z.enum(PROFESSIONAL_EXPERIENCE),
    linkedinUrl: optionalUrl.optional().or(z.literal("")),
    hearAbout: z.enum(HEAR_ABOUT_OPTIONS),
    referredBy: z.string().trim().min(1).max(120),
    referrerRelationship: z.string().trim().max(300).optional().or(z.literal("")),
    experiences: z.array(z.enum(APPLICATION_EXPERIENCES)).min(1).max(APPLICATION_EXPERIENCES.length),
    socialSetting: z.enum(SOCIAL_SETTINGS),
    consentAccepted: z.literal(true),
  })
  .superRefine((value, ctx) => {
    if (
      value.professionalLevel === PROFESSIONAL_LEVEL_OTHER &&
      !value.professionalLevelOther
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["professionalLevelOther"],
        message: "Please specify your professional level.",
      });
    }
  });

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return NextResponse.json({ error: "Application link is required." }, { status: 400 });
  }

  const application = await getApplicationByToken(token);
  if (!application || !isApplicationTokenValid(application)) {
    return NextResponse.json(
      { error: "This application link is invalid or has expired." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    application: {
      name: application.name,
      email: application.email,
      phone: application.phone,
      sector: application.sector,
      referredBy: application.referredBy,
      status: application.status,
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete every required field." },
      { status: 400 },
    );
  }

  const application = await getApplicationByToken(parsed.data.token);
  if (!application || !isApplicationTokenValid(application)) {
    return NextResponse.json(
      { error: "This application link is invalid or has expired." },
      { status: 404 },
    );
  }

  if (application.status === "approved") {
    return NextResponse.json(
      { error: "This application has already been approved." },
      { status: 409 },
    );
  }

  await db
    .update(cohortApplications)
    .set({
      name: parsed.data.fullName,
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone,
      nearLondon: parsed.data.nearLondon,
      sector: parsed.data.sector,
      jobTitle: parsed.data.jobTitle,
      profession: parsed.data.jobTitle,
      professionalLevel: parsed.data.professionalLevel,
      professionalLevelOther: parsed.data.professionalLevelOther || null,
      professionalExperience: parsed.data.professionalExperience,
      linkedin: parsed.data.linkedinUrl || null,
      hearAbout: parsed.data.hearAbout,
      referredBy: parsed.data.referredBy,
      referrerRelationship: parsed.data.referrerRelationship || null,
      experiences: JSON.stringify(parsed.data.experiences),
      socialSetting: parsed.data.socialSetting,
      consentAccepted: true,
      city: parsed.data.nearLondon ? "London" : application.city,
      status: "submitted",
      submittedAt: new Date(),
    })
    .where(eq(cohortApplications.id, application.id));

  try {
    await sendApplicationReceivedAdminEmail({
      name: parsed.data.fullName,
      email: parsed.data.email,
    });
  } catch (error) {
    console.error("[apply] admin email failed", error);
  }

  return NextResponse.json({ ok: true });
}
