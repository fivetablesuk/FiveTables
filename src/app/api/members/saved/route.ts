import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { savedExperiences } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { getExperience } from "@/lib/experiences";
import { listSavedExperienceSlugs } from "@/lib/members-queries";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const saved = await listSavedExperienceSlugs(session.id);
  return NextResponse.json({ saved });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { slug?: string };
  try {
    body = (await request.json()) as { slug?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const slug = body.slug?.trim() ?? "";
  if (!slug || !getExperience(slug)) {
    return NextResponse.json({ error: "Unknown experience." }, { status: 400 });
  }

  const existing = await listSavedExperienceSlugs(session.id);
  if (existing.includes(slug)) {
    await db
      .delete(savedExperiences)
      .where(
        and(
          eq(savedExperiences.memberId, session.id),
          eq(savedExperiences.experienceSlug, slug),
        ),
      );
  } else {
    await db.insert(savedExperiences).values({
      memberId: session.id,
      experienceSlug: slug,
    });
  }

  const saved = await listSavedExperienceSlugs(session.id);
  return NextResponse.json({ ok: true, saved });
}
