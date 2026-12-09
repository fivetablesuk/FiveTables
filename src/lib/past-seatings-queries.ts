import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";

export async function listPastSeatingsWithMedia() {
  const events = await db
    .select()
    .from(pastSeatings)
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
