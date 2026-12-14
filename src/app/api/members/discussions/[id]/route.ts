import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { discussionReplies, discussions } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  let body: { title?: string; body?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(discussions)
    .where(eq(discussions.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Discussion not found." }, { status: 404 });
  }

  if (existing.authorId !== session.id && session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const title = body.title?.trim() || existing.title;
  const content = body.body?.trim() || existing.body;
  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and message are required." },
      { status: 400 },
    );
  }

  const [updated] = await db
    .update(discussions)
    .set({ title, body: content })
    .where(eq(discussions.id, id))
    .returning({
      id: discussions.id,
      author: discussions.authorName,
      table: discussions.tableRoman,
      title: discussions.title,
      body: discussions.body,
      replies: discussions.repliesCount,
      createdAt: discussions.createdAt,
      authorId: discussions.authorId,
    });

  return NextResponse.json({ ok: true, post: updated });
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const [existing] = await db
    .select({ id: discussions.id, authorId: discussions.authorId })
    .from(discussions)
    .where(eq(discussions.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Discussion not found." }, { status: 404 });
  }

  if (existing.authorId !== session.id && session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await db
    .delete(discussionReplies)
    .where(eq(discussionReplies.discussionId, id));
  await db.delete(discussions).where(eq(discussions.id, id));

  return NextResponse.json({ ok: true });
}
