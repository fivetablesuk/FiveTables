import { NextResponse } from "next/server";
import { db } from "@/db";
import { discussions } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { listDiscussions } from "@/lib/members-queries";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const posts = await listDiscussions();
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { title?: string; body?: string };
  try {
    body = (await request.json()) as { title?: string; body?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = body.title?.trim() ?? "";
  const content = body.body?.trim() ?? "";
  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and message are required." },
      { status: 400 },
    );
  }

  const [created] = await db
    .insert(discussions)
    .values({
      authorId: session.id,
      authorName: session.firstName,
      tableRoman: session.table,
      title,
      body: content,
      repliesCount: 0,
    })
    .returning({
      id: discussions.id,
      authorId: discussions.authorId,
      author: discussions.authorName,
      table: discussions.tableRoman,
      title: discussions.title,
      body: discussions.body,
      replies: discussions.repliesCount,
      createdAt: discussions.createdAt,
    });

  return NextResponse.json({ ok: true, post: created });
}
