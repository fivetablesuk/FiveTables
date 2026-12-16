import { put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { pastSeatingMedia, pastSeatings } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import {
  getPastSeatingById,
  listPastSeatingsWithMedia,
  nextMediaSortOrder,
} from "@/lib/past-seatings-queries";

const MAX_SERVER_BYTES = 4 * 1024 * 1024; // under Vercel request body limit

function isAllowed(type: string) {
  return (
    type.startsWith("image/") ||
    type.startsWith("video/") ||
    type === "application/octet-stream"
  );
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          "BLOB_READ_WRITE_TOKEN is missing. Add it in Vercel Production env and redeploy.",
      },
      { status: 500 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid form upload. File may be too large for server upload." },
      { status: 400 },
    );
  }

  const seatingId = String(form.get("seatingId") || "").trim();
  const file = form.get("file");

  if (!seatingId || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Seating and file are required." },
      { status: 400 },
    );
  }

  if (file.size > MAX_SERVER_BYTES) {
    return NextResponse.json(
      {
        error:
          "File too large for server upload. Use the browser uploader (multipart) for videos over 4MB.",
        useClientUpload: true,
      },
      { status: 413 },
    );
  }

  const contentType = file.type || "application/octet-stream";
  if (!isAllowed(contentType)) {
    return NextResponse.json(
      { error: `Unsupported file type: ${contentType || "unknown"}` },
      { status: 400 },
    );
  }

  const seating = await getPastSeatingById(seatingId);
  if (!seating) {
    return NextResponse.json({ error: "Seating not found." }, { status: 404 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "upload.bin";
  const pathname = `past-seatings/${seatingId}/${Date.now()}-${safeName}`;

  try {
    const blob = await put(pathname, file, {
      access: "public",
      contentType,
      addRandomSuffix: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    const type = contentType.startsWith("video/") ? "video" : "photo";
    const sortOrder = await nextMediaSortOrder(seatingId);
    await db.insert(pastSeatingMedia).values({
      seatingId,
      url: blob.url,
      caption: file.name.replace(/\.[^.]+$/, "") || "Gallery item",
      type,
      sortOrder,
    });
    await db
      .update(pastSeatings)
      .set({ updatedAt: new Date() })
      .where(eq(pastSeatings.id, seatingId));

    const events = await listPastSeatingsWithMedia({ includeDrafts: true });
    return NextResponse.json({ ok: true, url: blob.url, events });
  } catch (error) {
    console.error("[past-seatings/media]", error);
    return NextResponse.json(
      {
        error:
          (error as Error).message ||
          "Upload failed. Check BLOB_READ_WRITE_TOKEN on Vercel.",
      },
      { status: 500 },
    );
  }
}
