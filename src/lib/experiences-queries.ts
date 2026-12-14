import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import type { Experience } from "@/lib/experiences";

export type ManagedExperience = Experience & {
  id: string;
  status: "draft" | "published";
  sortOrder: number;
};

function parseDetails(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.map((item) => String(item)).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function mapRow(row: typeof experiences.$inferSelect): ManagedExperience {
  return {
    id: row.id,
    slug: row.slug,
    monthLabel: row.monthLabel,
    title: row.title,
    summary: row.summary,
    description: row.description,
    image: row.image,
    heroImage: row.heroImage || undefined,
    details: parseDetails(row.detailsJson),
    ctaHref: row.ctaHref || undefined,
    ctaLabel: row.ctaLabel || undefined,
    status: row.status === "published" ? "published" : "draft",
    sortOrder: row.sortOrder,
  };
}

export async function listManagedExperiences(options?: {
  includeDrafts?: boolean;
}) {
  const rows = options?.includeDrafts
    ? await db
        .select()
        .from(experiences)
        .orderBy(asc(experiences.sortOrder), desc(experiences.createdAt))
    : await db
        .select()
        .from(experiences)
        .where(eq(experiences.status, "published"))
        .orderBy(asc(experiences.sortOrder), desc(experiences.createdAt));

  return rows.map(mapRow);
}

export async function getManagedExperienceById(id: string) {
  const [row] = await db
    .select()
    .from(experiences)
    .where(eq(experiences.id, id))
    .limit(1);
  return row ? mapRow(row) : null;
}

export async function getManagedExperienceBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(experiences)
    .where(eq(experiences.slug, slug))
    .limit(1);
  return row ? mapRow(row) : null;
}

export function slugifyTitle(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
