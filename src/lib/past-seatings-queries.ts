import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";
import {
  parseMediaTags,
  type PastSeatingStatus,
} from "@/lib/past-seatings";

export async function listPastSeatingsWithMedia(options?: {
  includeDrafts?: boolean;
}) {
  const events = options?.includeDrafts
    ? await db.select().from(pastSeatings).orderBy(desc(pastSeatings.dateIso))
    : await db
        .select()
        .from(pastSeatings)
        .where(eq(pastSeatings.status, "published"))
        .orderBy(desc(pastSeatings.dateIso));

  const media = await db
    .select()
    .from(pastSeatingMedia)
    .orderBy(asc(pastSeatingMedia.sortOrder), asc(pastSeatingMedia.createdAt));

  return events.map((event) => {
    const items = media
      .filter((item) => item.seatingId === event.id)
      .map((item) => ({
        id: item.id,
        type: (item.type === "video" ? "video" : "photo") as "photo" | "video",
        src: item.url,
        caption: item.caption || "Gallery item",
        tags: parseMediaTags(item.tags),
        sortOrder: item.sortOrder,
        pinned: Boolean(item.pinned),
      }));

    return {
      id: event.id,
      title: event.title,
      dateLabel: event.dateLabel,
      dateIso: event.dateIso,
      tablesLabel: event.tablesLabel,
      venue: event.venue,
      status: (event.status === "published" ? "published" : "draft") as PastSeatingStatus,
      media: items,
    };
  });
}

/** Rewrite 0..n sortOrder for a seating's gallery (first = shown first). */
export async function rewriteSeatingMediaOrder(seatingId: string, orderedIds: string[]) {
  await Promise.all(
    orderedIds.map((id, index) =>
      db
        .update(pastSeatingMedia)
        .set({ sortOrder: index })
        .where(eq(pastSeatingMedia.id, id)),
    ),
  );
  await db
    .update(pastSeatings)
    .set({ updatedAt: new Date() })
    .where(eq(pastSeatings.id, seatingId));
}

export async function listSeatingMediaOrdered(seatingId: string) {
  return db
    .select()
    .from(pastSeatingMedia)
    .where(eq(pastSeatingMedia.seatingId, seatingId))
    .orderBy(asc(pastSeatingMedia.sortOrder), asc(pastSeatingMedia.createdAt));
}

/** Rewrite 0..n sortOrder from the current gallery sequence. */
export async function normalizeSeatingGallery(seatingId: string) {
  const rows = await listSeatingMediaOrdered(seatingId);
  await rewriteSeatingMediaOrder(
    seatingId,
    rows.map((row) => row.id),
  );
}

/** Pin helper: keep the featured flag and place the item first. */
export async function moveSeatingMediaToFront(seatingId: string, mediaId: string) {
  const rows = await listSeatingMediaOrdered(seatingId);
  const ids = rows.map((row) => row.id).filter((id) => id !== mediaId);
  if (!rows.some((row) => row.id === mediaId)) return;
  await rewriteSeatingMediaOrder(seatingId, [mediaId, ...ids]);
}

export async function nextMediaSortOrder(seatingId: string) {
  const rows = await listSeatingMediaOrdered(seatingId);
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((row) => row.sortOrder)) + 1;
}

export async function getPastSeatingById(id: string) {
  const [event] = await db
    .select()
    .from(pastSeatings)
    .where(eq(pastSeatings.id, id))
    .limit(1);
  return event ?? null;
}

export async function getPastSeatingMediaById(id: string) {
  const [item] = await db
    .select()
    .from(pastSeatingMedia)
    .where(eq(pastSeatingMedia.id, id))
    .limit(1);
  return item ?? null;
}
