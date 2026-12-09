import { NextResponse } from "next/server";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { listPastSeatingsWithMedia } from "@/lib/past-seatings-queries";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const events = await listPastSeatingsWithMedia();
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

  if (!title || !dateLabel || !dateIso) {
    return NextResponse.json(
      { error: "Title and date are required." },
      { status: 400 },
    );
  }

  await db.insert(pastSeatings).values({
    title,
    dateLabel,
    dateIso,
    tablesLabel,
    venue,
  });

  const events = await listPastSeatingsWithMedia();
  return NextResponse.json({ ok: true, events });
}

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

  await db.insert(pastSeatingMedia).values({
    seatingId,
    url,
    caption,
    type,
  });

  const events = await listPastSeatingsWithMedia();
  return NextResponse.json({ ok: true, events });
}
