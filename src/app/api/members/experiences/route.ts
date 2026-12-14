import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import {
  getManagedExperienceById,
  getManagedExperienceBySlug,
  listManagedExperiences,
  slugifyTitle,
} from "@/lib/experiences-queries";

function normalizeStatus(value?: string) {
  return value === "published" ? "published" : "draft";
}

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const items = await listManagedExperiences({
    includeDrafts: session.role === "admin",
  });
  return NextResponse.json({ experiences: items });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    slug?: string;
    monthLabel?: string;
    title?: string;
    summary?: string;
    description?: string;
    image?: string;
    heroImage?: string;
    details?: string[] | string;
    ctaHref?: string;
    ctaLabel?: string;
    status?: string;
    sortOrder?: number;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = body.title?.trim() ?? "";
  const monthLabel = body.monthLabel?.trim() ?? "";
  const summary = body.summary?.trim() ?? "";
  if (!title || !monthLabel || !summary) {
    return NextResponse.json(
      { error: "Title, month and summary are required." },
      { status: 400 },
    );
  }

  let slug = (body.slug?.trim() || slugifyTitle(title)).toLowerCase();
  if (!slug) slug = `experience-${Date.now()}`;

  const clash = await getManagedExperienceBySlug(slug);
  if (clash) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const details = Array.isArray(body.details)
    ? body.details
    : String(body.details || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

  const [created] = await db
    .insert(experiences)
    .values({
      slug,
      monthLabel,
      title,
      summary,
      description: body.description?.trim() || summary,
      image: body.image?.trim() || "/images/experiences/placeholder.jpg",
      heroImage: body.heroImage?.trim() || null,
      detailsJson: JSON.stringify(details),
      ctaHref: body.ctaHref?.trim() || null,
      ctaLabel: body.ctaLabel?.trim() || null,
      status: normalizeStatus(body.status),
      sortOrder: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
      updatedAt: new Date(),
    })
    .returning({ id: experiences.id });

  const items = await listManagedExperiences({ includeDrafts: true });
  return NextResponse.json({ ok: true, id: created?.id, experiences: items });
}

export async function PATCH(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    id?: string;
    slug?: string;
    monthLabel?: string;
    title?: string;
    summary?: string;
    description?: string;
    image?: string;
    heroImage?: string;
    details?: string[] | string;
    ctaHref?: string;
    ctaLabel?: string;
    status?: string;
    sortOrder?: number;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const id = body.id?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ error: "Experience id is required." }, { status: 400 });
  }

  const existing = await getManagedExperienceById(id);
  if (!existing) {
    return NextResponse.json({ error: "Experience not found." }, { status: 404 });
  }

  const title = body.title?.trim() || existing.title;
  const monthLabel = body.monthLabel?.trim() || existing.monthLabel;
  const summary = body.summary?.trim() || existing.summary;
  let slug = (body.slug?.trim() || existing.slug).toLowerCase();

  if (slug !== existing.slug) {
    const clash = await getManagedExperienceBySlug(slug);
    if (clash && clash.id !== id) {
      return NextResponse.json({ error: "Slug already in use." }, { status: 409 });
    }
  }

  const details = Array.isArray(body.details)
    ? body.details
    : body.details !== undefined
      ? String(body.details)
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
      : existing.details || [];

  await db
    .update(experiences)
    .set({
      slug,
      monthLabel,
      title,
      summary,
      description:
        body.description !== undefined
          ? body.description.trim()
          : existing.description,
      image: body.image?.trim() || existing.image,
      heroImage:
        body.heroImage !== undefined
          ? body.heroImage.trim() || null
          : existing.heroImage || null,
      detailsJson: JSON.stringify(details),
      ctaHref:
        body.ctaHref !== undefined
          ? body.ctaHref.trim() || null
          : existing.ctaHref || null,
      ctaLabel:
        body.ctaLabel !== undefined
          ? body.ctaLabel.trim() || null
          : existing.ctaLabel || null,
      status:
        body.status !== undefined
          ? normalizeStatus(body.status)
          : existing.status,
      sortOrder:
        body.sortOrder !== undefined && Number.isFinite(body.sortOrder)
          ? Number(body.sortOrder)
          : existing.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(experiences.id, id));

  const items = await listManagedExperiences({ includeDrafts: true });
  return NextResponse.json({ ok: true, experiences: items });
}

export async function DELETE(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { id?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const id = body.id?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ error: "Experience id is required." }, { status: 400 });
  }

  await db.delete(experiences).where(eq(experiences.id, id));
  const items = await listManagedExperiences({ includeDrafts: true });
  return NextResponse.json({ ok: true, experiences: items });
}
