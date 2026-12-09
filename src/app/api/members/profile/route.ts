import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import {
  createMemberSession,
  getMemberSession,
  toMemberSession,
} from "@/lib/auth";
import { tableFromSector } from "@/lib/member-tables";
import { SECTORS } from "@/lib/sectors";

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    name?: string;
    profession?: string;
    city?: string;
    phone?: string;
    bio?: string;
    sector?: string;
    avatarUrl?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const profession = body.profession?.trim() ?? "";
  const city = body.city?.trim() ?? "";
  const phone = body.phone?.trim() ?? "";
  const bio = body.bio?.trim() ?? "";
  const sector = body.sector?.trim() ?? "";
  const avatarUrl = body.avatarUrl?.trim() || null;

  if (!name || !profession || !city || !phone || !sector) {
    return NextResponse.json(
      { error: "Name, profession, city, phone and table are required." },
      { status: 400 },
    );
  }

  if (!SECTORS.some((item) => item.value === sector)) {
    return NextResponse.json({ error: "Choose a valid table." }, { status: 400 });
  }

  const table = tableFromSector(sector);

  const [updated] = await db
    .update(members)
    .set({
      name,
      profession,
      city,
      phone,
      bio: bio || null,
      avatarUrl,
      sector,
      tableRoman: table.table,
      tableName: table.tableName,
      profileComplete: true,
    })
    .where(eq(members.id, session.id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Unable to save profile." }, { status: 500 });
  }

  const nextSession = toMemberSession(updated);
  await createMemberSession(nextSession);
  return NextResponse.json({ ok: true, session: nextSession });
}
