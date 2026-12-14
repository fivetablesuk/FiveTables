import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";
import type { PastSeatingStatus } from "@/lib/past-seatings";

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

  return events.map((event) => ({
    id: event.id,
    title: event.title,
    dateLabel: event.dateLabel,
    dateIso: event.dateIso,
    tablesLabel: event.tablesLabel,
    venue: event.venue,
    status: (event.status === "published" ? "published" : "draft") as PastSeatingStatus,
    media: media
      .filter((item) => item.seatingId === event.id)
      .map((item) => ({
        id: item.id,
        type: (item.type === "video" ? "video" : "photo") as "photo" | "video",
        src: item.url,
        caption: item.caption || "Gallery item",
      })),
  }));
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
