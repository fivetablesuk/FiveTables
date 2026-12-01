import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import {
  createMemberSession,
  toMemberSession,
} from "@/lib/auth";
import { sendMemberSignupEmails } from "@/lib/member-emails";
import { tableFromSector } from "@/lib/member-tables";
import { hashPassword } from "@/lib/password";
import { SECTORS } from "@/lib/sectors";

export async function POST(request: Request) {
  let body: {
    name?: string;
    email?: string;
    password?: string;
    sector?: string;
    profession?: string;
    city?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const sector = body.sector?.trim() ?? "";
  const profession = body.profession?.trim() || null;
  const city = body.city?.trim() || "London";

  if (!name || !email || !password || !sector) {
    return NextResponse.json(
      { error: "Name, email, password and sector are required." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  if (!SECTORS.some((item) => item.value === sector)) {
    return NextResponse.json({ error: "Choose a valid sector." }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const table = tableFromSector(sector);

  const [created] = await db
    .insert(members)
    .values({
      name,
      email,
      passwordHash: hashPassword(password),
      profession,
      city,
      sector,
      tableRoman: table.table,
      tableName: table.tableName,
      role: "member",
      status: "pending",
    })
    .returning();

  if (!created) {
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 },
    );
  }

  try {
    await sendMemberSignupEmails({
      name,
      email,
      tableName: table.tableName,
    });
  } catch (error) {
    console.error("signup email failed", error);
  }

  const session = toMemberSession(created);
  await createMemberSession(session);

  return NextResponse.json({ ok: true, session });
}
