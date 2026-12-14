import { del } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import {
  getPastSeatingById,
  getPastSeatingMediaById,
  listPastSeatingsWithMedia,
} from "@/lib/past-seatings-queries";

function normalizeStatus(value?: string) {
  return value === "published" ? "published" : "draft";
}

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const events = await listPastSeatingsWithMedia({
    includeDrafts: session.role === "admin",
  });
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    title?: string;
    dateLabel?: string;
    dateIso?: string;
    tablesLabel?: string;
    venue?: string;
    status?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = body.title?.trim() ?? "";
  const dateLabel = body.dateLabel?.trim() ?? "";
  const dateIso = body.dateIso?.trim() ?? "";
  const tablesLabel = body.tablesLabel?.trim() || "The Exchange";
  const venue = body.venue?.trim() || "London";
  const status = normalizeStatus(body.status);

  if (!title || !dateLabel || !dateIso) {
    return NextResponse.json(
      { error: "Title and date are required." },
      { status: 400 },
    );
  }

  const [created] = await db
    .insert(pastSeatings)
    .values({
      title,
      dateLabel,
      dateIso,
      tablesLabel,
      venue,
      status,
      updatedAt: new Date(),
    })
    .returning({ id: pastSeatings.id });

  const events = await listPastSeatingsWithMedia({ includeDrafts: true });
  return NextResponse.json({ ok: true, id: created?.id, events });
}

/** Add media to a seating */
export async function PUT(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    seatingId?: string;
    url?: string;
    caption?: string;
    type?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const seatingId = body.seatingId?.trim() ?? "";
  const url = body.url?.trim() ?? "";
  const caption = body.caption?.trim() || "Gallery item";
  const type = body.type === "video" ? "video" : "photo";

  if (!seatingId || !url) {
    return NextResponse.json(
      { error: "Seating and media URL are required." },
      { status: 400 },
    );
  }

  const seating = await getPastSeatingById(seatingId);
  if (!seating) {
    return NextResponse.json({ error: "Seating not found." }, { status: 404 });
  }

  await db.insert(pastSeatingMedia).values({
    seatingId,
    url,
    caption,
    type,
  });

  await db
    .update(pastSeatings)
    .set({ updatedAt: new Date() })
    .where(eq(pastSeatings.id, seatingId));

  const events = await listPastSeatingsWithMedia({ includeDrafts: true });
  return NextResponse.json({ ok: true, events });
}

/** Update seating details / save draft / publish */
export async function PATCH(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    id?: string;
    title?: string;
    dateLabel?: string;
    dateIso?: string;
    tablesLabel?: string;
    venue?: string;
    status?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const id = body.id?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ error: "Seating id is required." }, { status: 400 });
  }

  const existing = await getPastSeatingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Seating not found." }, { status: 404 });
  }

  const title = body.title?.trim() ?? existing.title;
  const dateLabel = body.dateLabel?.trim() ?? existing.dateLabel;
  const dateIso = body.dateIso?.trim() ?? existing.dateIso;
  const tablesLabel = body.tablesLabel?.trim() || existing.tablesLabel;
  const venue = body.venue?.trim() || existing.venue;
  const status =
    body.status !== undefined
      ? normalizeStatus(body.status)
      : normalizeStatus(existing.status);

  if (!title || !dateLabel || !dateIso) {
    return NextResponse.json(
      { error: "Title and date are required." },
      { status: 400 },
    );
  }

  await db
    .update(pastSeatings)
    .set({
      title,
      dateLabel,
      dateIso,
      tablesLabel,
      venue,
      status,
      updatedAt: new Date(),
    })
    .where(eq(pastSeatings.id, id));

  const events = await listPastSeatingsWithMedia({ includeDrafts: true });
  return NextResponse.json({ ok: true, events });
}

/** Delete seating or media */
export async function DELETE(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { seatingId?: string; mediaId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const seatingId = body.seatingId?.trim() ?? "";
  const mediaId = body.mediaId?.trim() ?? "";

  if (!seatingId && !mediaId) {
    return NextResponse.json(
      { error: "Provide seatingId or mediaId." },
      { status: 400 },
    );
  }

  if (mediaId) {
    const item = await getPastSeatingMediaById(mediaId);
    if (!item) {
      return NextResponse.json({ error: "Media not found." }, { status: 404 });
    }
    try {
      if (item.url.includes("blob.vercel-storage.com")) {
        await del(item.url);
      }
    } catch {
      // DB delete still proceeds if blob cleanup fails
    }
    await db.delete(pastSeatingMedia).where(eq(pastSeatingMedia.id, mediaId));
    await db
      .update(pastSeatings)
      .set({ updatedAt: new Date() })
      .where(eq(pastSeatings.id, item.seatingId));
  } else if (seatingId) {
    const seating = await getPastSeatingById(seatingId);
    if (!seating) {
      return NextResponse.json({ error: "Seating not found." }, { status: 404 });
    }
    const media = await db
      .select({ url: pastSeatingMedia.url })
      .from(pastSeatingMedia)
      .where(eq(pastSeatingMedia.seatingId, seatingId));
    for (const item of media) {
      try {
        if (item.url.includes("blob.vercel-storage.com")) {
          await del(item.url);
        }
      } catch {
        // continue
      }
    }
    await db.delete(pastSeatings).where(eq(pastSeatings.id, seatingId));
  }

  const events = await listPastSeatingsWithMedia({ includeDrafts: true });
  return NextResponse.json({ ok: true, events });
}
