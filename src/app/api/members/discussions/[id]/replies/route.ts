import { asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { discussionReplies, discussions } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const replies = await db
    .select({
      id: discussionReplies.id,
      author: discussionReplies.authorName,
      table: discussionReplies.tableRoman,
      body: discussionReplies.body,
      createdAt: discussionReplies.createdAt,
    })
    .from(discussionReplies)
    .where(eq(discussionReplies.discussionId, id))
    .orderBy(asc(discussionReplies.createdAt));

  return NextResponse.json({ replies });
}

export async function POST(request: Request, { params }: Params) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  let body: { body?: string };
  try {
    body = (await request.json()) as { body?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const content = body.body?.trim() ?? "";
  if (!content) {
    return NextResponse.json({ error: "Reply text is required." }, { status: 400 });
  }

  const [discussion] = await db
    .select({ id: discussions.id })
    .from(discussions)
    .where(eq(discussions.id, id))
    .limit(1);

  if (!discussion) {
    return NextResponse.json({ error: "Discussion not found." }, { status: 404 });
  }

  const [reply] = await db
    .insert(discussionReplies)
    .values({
      discussionId: id,
      authorId: session.id,
      authorName: session.firstName,
      tableRoman: session.table,
      body: content,
    })
    .returning({
      id: discussionReplies.id,
      author: discussionReplies.authorName,
      table: discussionReplies.tableRoman,
      body: discussionReplies.body,
      createdAt: discussionReplies.createdAt,
    });

  await db
    .update(discussions)
    .set({ repliesCount: sql`${discussions.repliesCount} + 1` })
    .where(eq(discussions.id, id));

  return NextResponse.json({ ok: true, reply });
}
