import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { members, type Member } from "@/db/schema";
import { verifyPassword } from "@/lib/password";

export const MEMBER_SESSION_COOKIE = "ft_member_session";

export type MemberRole = "admin" | "host" | "member";
export type MemberStatus = "approved" | "pending" | "suspended";

export type MemberSession = {
  id: string;
  email: string;
  name: string;
  firstName: string;
  role: MemberRole;
  status: MemberStatus;
  table: string;
  tableName: string;
  initials: string;
  profileComplete: boolean;
  sector?: string | null;
  profession?: string | null;
  city?: string | null;
  phone?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

function getAuthSecret() {
  return (
    process.env.MEMBER_AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "five-tables-dev-secret"
  );
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FT";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function firstNameFromName(name: string) {
  return name.trim().split(/\s+/).filter(Boolean)[0] || "Member";
}

export function toMemberSession(member: Member): MemberSession {
  return {
    id: member.id,
    email: member.email.toLowerCase(),
    name: member.name,
    firstName: firstNameFromName(member.name),
    role: (member.role as MemberRole) || "member",
    status: (member.status as MemberStatus) || "pending",
    table: member.tableRoman || "V",
    tableName: member.tableName || "Business & Leadership",
    initials: initialsFromName(member.name),
    profileComplete: Boolean(member.profileComplete),
    sector: member.sector,
    profession: member.profession,
    city: member.city,
    phone: member.phone,
    bio: member.bio,
    avatarUrl: member.avatarUrl,
  };
}

function sign(payload: string) {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

function encodeSession(session: MemberSession) {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

function decodeSession(token: string | undefined): MemberSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as MemberSession;
    if (!session?.email || !session?.name || !session?.id) return null;
    return session;
  } catch {
    return null;
  }
}

export async function authenticateMember(
  email: string,
  password: string,
): Promise<MemberSession | null> {
  const normalized = email.trim().toLowerCase();
  const [member] = await db
    .select()
    .from(members)
    .where(eq(members.email, normalized))
    .limit(1);

  if (!member) return null;
  if (!verifyPassword(password, member.passwordHash)) return null;
  if (member.status === "suspended") return null;
  return toMemberSession(member);
}

export async function createMemberSession(session: MemberSession) {
  const store = await cookies();
  store.set(MEMBER_SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearMemberSession() {
  const store = await cookies();
  store.delete(MEMBER_SESSION_COOKIE);
}

export async function getMemberSession(): Promise<MemberSession | null> {
  const store = await cookies();
  const session = decodeSession(store.get(MEMBER_SESSION_COOKIE)?.value);
  if (!session) return null;

  // Refresh from DB so profileComplete / status stay current.
  const [member] = await db
    .select()
    .from(members)
    .where(eq(members.id, session.id))
    .limit(1);
  if (!member || member.status === "suspended") return null;
  return toMemberSession(member);
}

export async function listPendingMembers() {
  return db
    .select({
      id: members.id,
      name: members.name,
      email: members.email,
      sector: members.sector,
      tableRoman: members.tableRoman,
      tableName: members.tableName,
      createdAt: members.createdAt,
    })
    .from(members)
    .where(eq(members.status, "pending"));
}
